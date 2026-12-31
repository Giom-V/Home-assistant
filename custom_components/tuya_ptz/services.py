"""Services for Tuya PTZ camera control."""

from __future__ import annotations

import voluptuous as vol
from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from .const import DEFAULT_PULSE_SECONDS, DIRECTIONS, DOMAIN, TUYA_DOMAIN
from .controller import TuyaPTZController

SERVICE_MOVE = "move"

MOVE_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_ENTITY_ID): cv.entity_ids,
        vol.Optional("camera_entity"): cv.entity_id,
        vol.Optional("direction"): vol.In(DIRECTIONS),
        vol.Optional("phase", default="pulse"): vol.In(["pulse", "start", "stop"]),
        vol.Optional("duration", default=DEFAULT_PULSE_SECONDS): vol.All(
            vol.Coerce(float), vol.Range(min=0.1, max=5.0)
        ),
    }
)


def _resolve_tuya_device_id(hass: HomeAssistant, entity_id: str) -> str | None:
    """Resolve the Tuya device ID from any entity belonging to the camera device."""
    entity_entry = er.async_get(hass).async_get(entity_id)
    if entity_entry is None or entity_entry.device_id is None:
        return None
    device_entry = dr.async_get(hass).async_get(entity_entry.device_id)
    if device_entry is None:
        return None
    for domain, identifier in device_entry.identifiers:
        if domain == TUYA_DOMAIN:
            return identifier
    return None


def _target_tuya_device_ids(hass: HomeAssistant, call: ServiceCall) -> list[str]:
    """Extract target Tuya device IDs from camera_entity or entity_id."""
    candidates: list[str] = []
    if camera_entity := call.data.get("camera_entity"):
        candidates.append(camera_entity)
    if entity_ids := call.data.get(ATTR_ENTITY_ID):
        candidates.extend(entity_ids)

    if not candidates:
        raise HomeAssistantError("Specify camera_entity or target entity_id")

    resolved: list[str] = []
    for entity_id in candidates:
        dev_id = _resolve_tuya_device_id(hass, entity_id)
        if not dev_id:
            raise HomeAssistantError(
                f"Entity {entity_id} is not linked to a Tuya device"
            )
        if dev_id not in resolved:
            resolved.append(dev_id)
    return resolved


def async_setup_services(hass: HomeAssistant) -> None:
    """Register tuya_ptz services."""
    if hass.services.has_service(DOMAIN, SERVICE_MOVE):
        return

    async def _async_handle_move(call: ServiceCall) -> None:
        controller: TuyaPTZController | None = hass.data.get(DOMAIN, {}).get(
            "controller"
        )
        if controller is None:
            raise HomeAssistantError("Tuya PTZ integration is not loaded")

        phase: str = call.data["phase"]
        direction: str | None = call.data.get("direction")
        duration: float = call.data["duration"]

        if phase in ("pulse", "start") and not direction:
            raise HomeAssistantError(f"direction is required when phase is '{phase}'")

        for dev_id in _target_tuya_device_ids(hass, call):
            if phase == "stop":
                await controller.async_stop(dev_id)
            elif phase == "start":
                assert direction is not None
                await controller.async_start(dev_id, direction)
            else:
                assert direction is not None
                await controller.async_pulse(dev_id, direction, duration=duration)

    hass.services.async_register(
        DOMAIN, SERVICE_MOVE, _async_handle_move, schema=MOVE_SCHEMA
    )
