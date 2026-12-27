"""Data and capability validation for Govee's documented OpenAPI schema."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any
from time import monotonic
import math

from .const import DIY_COLOR, MODE, MUSIC, RANGE, SCENE, SEGMENT, TOGGLE, WORK_MODE
from .h60a1 import COLOR_KEYS, KELVIN, RGB, CeilingColor
from .temperature import is_temperature, normalize, resolve_unit, related_cloud_unit

SETTING_KINDS = frozenset((MODE, MUSIC, SCENE, DIY_COLOR, WORK_MODE, RANGE, TOGGLE))


class InvalidCapabilityValue(ValueError):
    """The requested command does not match the device's advertised schema."""


def valid_value(parameters: dict[str, Any], value: Any) -> bool:
    """Validate a control value against discovery metadata; reject unknown STRUCTs."""
    data_type = str(parameters.get("dataType", "")).upper()
    if data_type == "ENUM":
        for option in parameters.get("options", []):
            if option.get("value", object()) == value or option.get("defaultValue", object()) == value:
                return True
            if any(child.get("value", object()) == value for child in option.get("options", [])):
                return True
        return False
    if data_type in ("INTEGER", "FLOAT", "DOUBLE"):
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            return False
        if not math.isfinite(value) or (data_type == "INTEGER" and int(value) != value):
            return False
        bounds = parameters.get("range", {})
        return (bounds.get("min", float("-inf")) <= value <= bounds.get("max", float("inf")))
    if data_type in ("STRUCT", "OBJECT"):
        if not isinstance(value, dict):
            return False
        fields = parameters.get("fields", [])
        allowed = {f.get("fieldName") for f in fields}
        if set(value) - allowed:
            return False
        for spec in fields:
            key = spec.get("fieldName")
            if spec.get("required", False) and key not in value:
                return False
            if key in value and not valid_value(spec, value[key]):
                return False
        return True
    if data_type in ("ARRAY",):
        if not isinstance(value, list):
            return False
        size = parameters.get("size", {})
        if not (size.get("min", 0) <= len(value) <= size.get("max", 10000)):
            return False
        choices = parameters.get("options", [])
        if choices:
            permitted = {item["value"] for item in choices if isinstance(item, dict) and isinstance(item.get("value"), (int, str))}
            return bool(permitted) and all(type(item) in (int, str) and item in permitted for item in value)
        element_spec = {"dataType": parameters.get("elementType", "INTEGER"), "range": parameters.get("elementRange", {})}
        return all(valid_value(element_spec, element) for element in value)
    # The API sometimes omits a dataType for read-only properties. Never send unknown writes.
    return False


@dataclass
class Device:
    sku: str
    device_id: str
    name: str
    kind: str
    capabilities: dict[tuple[str, str], dict] = field(default_factory=dict)
    states: dict[tuple[str, str], Any] = field(default_factory=dict)
    online: bool | None = None
    last_error: str | None = None
    scene_labels: dict[str, dict[str, Any]] = field(default_factory=dict)
    app_data: dict[str, Any] = field(default_factory=dict)
    app_source: bool = False
    cloud_source: bool = False
    cloud_capabilities: set[tuple[str, str]] = field(default_factory=set)
    last_report_at: float = 0.0
    last_transport: str | None = None
    last_command_result: str | None = None
    last_command_transport: str | None = None
    assumed_keys: set[tuple[str, str]] = field(default_factory=set)
    state_times: dict[tuple[str, str], float] = field(default_factory=dict)
    local_settings: dict[str, Any] = field(default_factory=dict)
    segment_colors: dict[int, int] = field(default_factory=dict)
    temperature_unit_override: str = 'auto'
    temperature_sources: dict[str, dict[str, str]] = field(default_factory=dict)
    ceiling_color: CeilingColor | None = field(init=False, default=None)

    def __post_init__(self):
        if self.sku.upper() == "H60A1":
            self.ceiling_color = CeilingColor()

    @classmethod
    def from_payload(cls, data: dict) -> "Device":
        device = cls(
            sku=data["sku"],
            device_id=data["device"],
            name=data.get("deviceName") or data["sku"],
            kind=data.get("type", "devices.types.unknown").removeprefix("devices.types."),
            app_data=data.get("private", {}),
            app_source=bool(data.get("private")),
        )
        for item in data.get("capabilities", []):
            kind, instance = item.get("type"), item.get("instance")
            if kind and instance:
                device.capabilities[(kind, instance)] = item
                if kind in ("devices.capabilities.dynamic_scene", "devices.capabilities.diy_color_setting"):
                    for opt in item.get("parameters", {}).get("options", []):
                        if "value" not in opt or "name" not in opt:
                            continue
                        prefix = "DIY" if instance == "diyScene" else ("Snapshot" if instance == "snapshot" else "Scene")
                        label = f"{prefix}: {opt['name']}"
                        device.scene_labels[label] = {"type": kind, "instance": instance, "value": opt["value"]}
        return device

    def has(self, kind: str, instance: str) -> bool:
        return (kind, instance) in self.capabilities

    def capability(self, kind: str, instance: str) -> dict | None:
        return self.capabilities.get((kind, instance))

    def options(self, kind: str, instance: str) -> list[dict]:
        cap = self.capability(kind, instance) or {}
        return cap.get("parameters", {}).get("options", [])

    def range(self, kind: str, instance: str) -> dict:
        cap = self.capability(kind, instance) or {}
        return cap.get("parameters", {}).get("range", {})

    def state(self, kind: str, instance: str) -> Any:
        return self.states.get((kind, instance))

    def valid_setting(self, kind: str, instance: str, value: Any) -> bool:
        """Only retain writable settings that still match discovery metadata."""
        if kind not in SETTING_KINDS:
            return False
        try:
            self.validate(kind, instance, value)
        except (InvalidCapabilityValue, TypeError, AttributeError):
            return False
        return True

    def accepts_report(self, kind: str, instance: str, value: Any) -> bool:
        # Some write-only controls report empty/unknown/unsupported sentinels.
        return value is not None and value != "" and (
            kind not in SETTING_KINDS or self.valid_setting(kind, instance, value))

    def _remember_native_setting(self, kind: str, instance: str, value: Any) -> None:
        # H6199 sends area/style/saturation (or mode/sensitivity) together.
        # Its next command must also use settings restored or read from a device.
        if self.sku == "H6199" and kind in SETTING_KINDS:
            self.local_settings[instance] = value

    def _read_ceiling_segments(self, instance, value, reported_at):
        """Only explicit, addressable segment values can update the per-segment cache."""
        from .capabilities import segment_indices
        field_name = {"segmentedColorRgb": "rgb", "segmentedBrightness": "brightness"}.get(instance)
        if not field_name or not isinstance(value, dict) or type(value.get(field_name)) is not int:
            return False
        spec = (self.capability(SEGMENT, instance) or {}).get("parameters", {})
        indices = value.get("segment")
        allowed = set(segment_indices(self))
        if (not isinstance(indices, list) or not indices or not valid_value(spec, value)
                or not all(type(i) is int and i in allowed for i in indices)):
            return False
        if field_name == "rgb":
            self.segment_colors.update(dict.fromkeys(indices, value["rgb"]))
            self.ceiling_color.reported_segments.update(indices)
            if value["rgb"]:
                self.local_settings.setdefault("segment_last_colors", {}).update(
                    dict.fromkeys(map(str, indices), value["rgb"]))
        else:
            self.set_segment_brightness(indices, value["brightness"])
        for index in indices:
            self.ceiling_color.segment_reports_at[instance, index] = reported_at
        return True

    def set_segment_brightness(self, indices, level):
        levels = self.local_settings.setdefault("segment_brightness", {})
        for index in indices:
            key = str(index)
            if self.ceiling_color:
                previous = level or levels.get(key)
                if previous:
                    self.local_settings.setdefault("segment_last_brightness", {})[key] = previous
            levels[key] = level

    def update_state(self, payload: dict, *, requested_at: float = 0.0) -> None:
        capabilities = payload.get("capabilities")
        if not isinstance(capabilities, list):
            return
        related_unit = related_cloud_unit(capabilities)
        color_fields = {}
        segment_fields = {}
        for item in capabilities:
            if not isinstance(item, dict) or not isinstance(item.get("state"), dict):
                continue
            state = item["state"]
            key = (item.get("type"), item.get("instance"))
            if not all(isinstance(part, str) and part for part in key):
                continue
            value = state.get("value")
            if self.ceiling_color and key in COLOR_KEYS:
                color_fields[key] = value
                continue
            if key[0] == "devices.capabilities.online" and key[1] == "online":
                if isinstance(value, bool) and self.last_report_at <= requested_at:
                    self.online = value
                continue
            if self.state_times.get(key, 0) > requested_at:
                continue
            temperature_info = None
            if is_temperature(*key):
                unit, reason = resolve_unit(
                    self, key[1], value, state, item, related_unit=related_unit,
                    capability=self.capabilities.get(key),
                )
                value = normalize(value, unit, instance=key[1], allow_numeric_text=True)
                temperature_info = {"source": "openapi", "input_unit": unit, "resolution": reason}
            if (key in self.assumed_keys and monotonic() - self.state_times.get(key, 0) < 6
                    and value != self.states.get(key)):
                # The cloud cache immediately after a write may predate the command.
                continue
            if self.accepts_report(*key, value):
                if self.ceiling_color and key[0] == SEGMENT:
                    segment_fields[key] = value
                    continue
                self.states[key] = value
                if temperature_info is not None:
                    self.temperature_sources[key[1]] = temperature_info
                self.assumed_keys.discard(key)
                self._remember_native_setting(*key, value)
        if self.ceiling_color:
            self.states.update(self.ceiling_color.read(self, color_fields, "openapi", requested_at))
            for key, value in segment_fields.items():
                if requested_at >= self.ceiling_color.changed_at and self._read_ceiling_segments(key[1], value, requested_at):
                    self.states[key] = value
                    self.assumed_keys.discard(key)
        self.last_error = None

    def report(self, states: dict, transport: str) -> dict:
        """Apply device feedback; a sent command must never call this method."""
        # Report decoders provide canonical Celsius, not raw API units.
        states = {key: normalize(value, "celsius", instance=key[1]) if is_temperature(*key) else value
                  for key, value in states.items()}
        states = {key: value for key, value in states.items() if self.accepts_report(*key, value)}
        now = monotonic()
        color_contact = False
        if self.ceiling_color:
            previous = self.ceiling_color.last_color_contact
            color = self.ceiling_color.read(self, states, transport)
            color_contact = self.ceiling_color.last_color_contact != previous
            states = {key: value for key, value in states.items() if key not in COLOR_KEYS
                      and (key[0] != SEGMENT or self._read_ceiling_segments(key[1], value, now))}
            states.update(color)
        if not states and not color_contact:
            return {}
        self.states.update(states)
        self.state_times.update({key: now for key in states})
        self.assumed_keys.difference_update(states)
        self.last_report_at = now
        self.last_transport = transport
        self.online = True
        self.last_error = None
        for key, value in states.items():
            if is_temperature(*key):
                self.temperature_sources[key[1]] = {"source": transport, "input_unit": "normalized_celsius"}
            self._remember_native_setting(*key, value)
        return states

    def assume(self, kind: str, instance: str, value: Any) -> None:
        """Keep explicitly labelled command-derived state for write-only BLE."""
        key = (kind, instance)
        if self.ceiling_color and key in COLOR_KEYS and (key != KELVIN or value):
            self.ceiling_color.assumed(key)
            if key == KELVIN:
                self.states.pop(RGB, None)
                self.assumed_keys.discard(RGB)
        self.states[(kind, instance)] = value
        self.assumed_keys.add((kind, instance))
        self.state_times[(kind, instance)] = monotonic()
        self._remember_native_setting(kind, instance, value)

    def validate(self, kind: str, instance: str, value: Any) -> None:
        cap = self.capability(kind, instance)
        if not cap:
            raise InvalidCapabilityValue(f"{instance}: capability not advertised")
        params = cap.get("parameters", {})
        if not valid_value(params, value):
            raise InvalidCapabilityValue(f"{instance}: invalid value for advertised schema")
        if kind == "devices.capabilities.work_mode" and instance == "workMode" and isinstance(value, dict):
            fields = params.get("fields", [])
            primary = next((f for f in fields if f.get("fieldName") == "workMode"), None)
            secondary = next((f for f in fields if f.get("fieldName") == "modeValue"), None)
            if primary and secondary and "modeValue" in value:
                current_mode = next((o for o in primary.get("options", []) if o.get("value") == value.get("workMode")), None)
                branch = next((o for o in secondary.get("options", []) if o.get("name") == (current_mode or {}).get("name")), None)
                if branch is None or not any(
                    o.get("value") == value["modeValue"] for o in branch.get("options", [])
                ) and branch.get("defaultValue", object()) != value["modeValue"]:
                    raise InvalidCapabilityValue("workMode: modeValue does not match selected working mode")
