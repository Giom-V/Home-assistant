"""Interpret whole-light color evidence from the H60A1 ceiling light."""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from time import monotonic

from .const import COLOR, ON_OFF

RGB = (COLOR, "colorRgb")
KELVIN = (COLOR, "colorTemperatureK")
COLOR_KEYS = (RGB, KELVIN)
OPENAPI_COLOR_DEVICES = "h60a1_openapi_color_devices"


def _channels(value: int) -> list[int]:
    return [value >> 16, (value >> 8) & 255, value & 255]


@dataclass
class CeilingColor:
    """Keep ambiguous cloud presets separate from the active fixture color."""

    mode: str = "unknown"
    source: str | None = None
    changed_at: float = 0.0
    last_push_at: float = 0.0
    last_color_contact: float = 0.0
    last_request: dict | None = None
    reports: dict[str, dict] = field(default_factory=dict)
    observed_at: dict[str, str] = field(default_factory=dict)
    reported_segments: set[int] = field(default_factory=set)
    segment_reports_at: dict[tuple[str, int], float] = field(default_factory=dict)

    def requested(self, key, value, transport):
        field_value = {"rgb": _channels(value)} if key == RGB else {"kelvin": value}
        self.last_request = {"transport": transport, **field_value}
        self.observed_at["request"] = datetime.now(UTC).isoformat(timespec="seconds")

    def assumed(self, key):
        self.mode = "rgb" if key == RGB else "color_temp"
        self.source = "assumed"
        self.changed_at = monotonic()
        self.reported_segments.clear()

    def read(self, device, fields, source, requested_at=None):
        """Return only color fields identified by this single report."""
        sample = {}
        rgb = fields.get(RGB)
        kelvin = fields.get(KELVIN)
        if type(rgb) is int and 0 <= rgb <= 0xFFFFFF:
            sample["rgb"] = _channels(rgb)
        else:
            rgb = None
        if type(kelvin) is int and (kelvin == 0 or 2000 <= kelvin <= 9000):
            sample["kelvin"] = kelvin
        else:
            kelvin = None
        if not sample:
            return {}

        now = monotonic()
        self.reports[source] = sample
        self.observed_at[source] = datetime.now(UTC).isoformat(timespec="seconds")
        if requested_at is not None and requested_at < self.changed_at:
            sample["result"] = "older_request"
            return {}
        if source in ("mqtt", "lan"):
            self.last_color_contact = now

        # The captured REST snapshot exposes two saved settings together. A
        # packet with both positive values cannot identify the active setting.
        if rgb and kelvin:
            sample["result"] = "ambiguous"
            return {}
        if kelvin:
            key, value, mode = KELVIN, kelvin, "color_temp"
        elif rgb or (rgb == 0 and kelvin == 0 and self.mode == "rgb"
                     and device.state(*RGB) == 0 and fields.get((ON_OFF, "powerSwitch")) != 0):
            key, value, mode = RGB, rgb, "rgb"
        else:
            # Empty/off placeholders carry no usable hue.
            sample["result"] = "no_color"
            return {}

        # A recently accepted write can precede the cloud state cache. Match
        # both the property and its value before clearing its assumed flag.
        if (requested_at is not None and self.source == "assumed"
                and now - self.changed_at < 6
                and (mode != self.mode or device.state(*key) != value)):
            sample["result"] = "awaiting_readback"
            return {}

        if self.mode != mode or device.state(*key) != value:
            self.reported_segments.clear()
        if mode == "color_temp":
            device.states.pop(RGB, None)
        device.assumed_keys.difference_update(COLOR_KEYS)
        self.mode, self.source = mode, source
        self.changed_at = now if requested_at is None else requested_at
        if source in ("mqtt", "lan"):
            self.last_push_at = now
        sample["result"] = "accepted"
        if mode == "rgb":
            return {RGB: value, KELVIN: 0}
        return {KELVIN: value}

    def diagnostics(self):
        return {"mode": self.mode, "source": self.source, "last_request": self.last_request,
                "observed_at": dict(self.observed_at),
                **{f"last_{source}": sample for source, sample in self.reports.items()}}
