"""Normalize read-only physical temperatures at the transport boundary.

OpenAPI unitless values may follow the app preference; BFF hundredths and
known binary frames are Celsius. Do not use numeric magnitude to infer units.
"""
from __future__ import annotations

import math

from .const import PROPERTY, TEMP_SETTING

# Documented unitless OpenAPI readings; preserve existing Celsius fallback
# for unknown models and for H7152 (its binary report is always Celsius).
FAHRENHEIT_SKUS = frozenset({
    "H5051", "H5053", "H5074", "H5075", "H5100", "H5102", "H5103", "H5105", "H5106",
    "H5107", "H5108", "H5109", "H5110", "H5111", "H5140", "H5171", "H5179",
    "H5220", "H5310", "H7130", "H7131", "H7132", "H7133", "H7134", "H7135",
    "H713A", "H713B", "H713C", "H7170", "H7171", "H7173", "H717A", "HS5106", "HS5108",
})
TEMPERATURE_MODES = ("auto", "celsius", "fahrenheit")
OPTION_KEY = "temperature_unit_by_device"


def is_temperature(kind, instance):
    return kind == PROPERTY and isinstance(instance, str) and (
        instance in ("sensorTemperature", "sensorTemperature2") or instance.endswith("Temperature")
    )


def parse_unit(value):
    if not isinstance(value, str):
        return None
    value = value.strip().lower().replace("°", "").replace(" ", "")
    if value in ("c", "celsius", "degc", "℃"):
        return "celsius"
    if value in ("f", "fahrenheit", "degf", "℉"):
        return "fahrenheit"
    return None


def display_preference(settings):
    """Read only unambiguous known settings encodings (never truthiness)."""
    value = settings.get("fahOpen")
    if type(value) in (bool, int) and value in (0, 1):
        return bool(value)
    if isinstance(value, str):
        value = value.strip().lower()
        if value in ("true", "1"):
            return True
        if value in ("false", "0"):
            return False
    value = settings.get("thermometerUnit")
    if type(value) is int or isinstance(value, str):
        if str(value) in ("0", "1"):
            return str(value) == "0"  # 0=F, 1=C in Govee device settings
        unit = parse_unit(value)
        if unit:
            return unit == "fahrenheit"
    return None


def explicit_unit(*objects):
    for obj in objects:
        if isinstance(obj, dict):
            for key in ("unit", "temperatureUnit", "unitOfMeasurement", "unit_of_measurement"):
                if unit := parse_unit(obj.get(key)):
                    return unit
    return None


def related_cloud_unit(capabilities):
    """Some heaters/kettles declare the ambient unit on target readback."""
    units = set()
    for item in capabilities:
        if not isinstance(item, dict) or item.get("type") != TEMP_SETTING:
            continue
        if item.get("instance") not in ("targetTemperature", "sliderTemperature"):
            continue
        state = item.get("state")
        if isinstance(state, dict):
            if unit := explicit_unit(state.get("value"), state):
                units.add(unit)
    return units.pop() if len(units) == 1 else None


def normalize(value, unit, *, instance="sensorTemperature", allow_numeric_text=False):
    if isinstance(value, dict):
        # A two-channel reply can include both readings in the same structure.
        fields = (instance, "value", "temperature", "currentTemperature", "tem", "sensorTemperature")
        value = next((value[k] for k in fields if type(value.get(k)) in (int, float)), None)
    if allow_numeric_text and isinstance(value, str):
        # Older API responses can serialize the scalar measurement as text.
        try:
            value = float(value)
        except ValueError:
            return None
    if type(value) not in (int, float) or value in (65535, 32767, -32768):
        return None
    try:
        if not math.isfinite(value):
            return None
        result = (value - 32) * 5 / 9 if unit == "fahrenheit" else value
    except (OverflowError, ValueError):
        return None
    # Wide physical envelope including cooking probes; no magnitude inference.
    return round(result, 4) if -273.15 <= result <= 1000 else None


def resolve_unit(device, instance, value, *metadata, source="openapi",
                 related_unit=None, capability=None):
    """Resolve units only for scalar cloud/JSON reports; binary/BFF are separate."""
    override = getattr(device, "temperature_unit_override", "auto")
    if source == "openapi" and override in TEMPERATURE_MODES[1:]:
        return override, "override"
    if unit := explicit_unit(value, *metadata):
        return unit, "metadata"
    if instance == "sensorTemperature" and related_unit:
        return related_unit, "target_state"
    if isinstance(capability, dict):
        if unit := explicit_unit(capability, capability.get("parameters")):
            return unit, "discovery"
    if instance.startswith("probe"):
        return "celsius", "probe_default"
    preference = device.app_data.get("fahrenheit")
    if type(preference) is bool:
        return ("fahrenheit" if preference else "celsius"), "app_preference"
    if device.sku.upper() in FAHRENHEIT_SKUS:
        return "fahrenheit", "sku_fallback"
    return "celsius", "legacy_fallback"
