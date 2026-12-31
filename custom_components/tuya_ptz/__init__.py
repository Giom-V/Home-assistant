"""Tuya PTZ integration adding directional controls to Core Tuya cameras."""

from __future__ import annotations

from homeassistant.config_entries import SOURCE_IMPORT, ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STOP, Platform
from homeassistant.core import Event, HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN
from .controller import TuyaPTZController
from .services import async_setup_services

PLATFORMS: list[Platform] = [Platform.BUTTON]
CONFIG_SCHEMA = cv.empty_config_schema(DOMAIN)


def _ensure_controller(hass: HomeAssistant) -> TuyaPTZController:
    """Return or create the shared TuyaPTZController instance."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if "controller" not in domain_data:
        controller = TuyaPTZController(hass)
        domain_data["controller"] = controller

        async def _async_on_stop(_event: Event) -> None:
            await controller.async_shutdown()

        domain_data["unsub_stop"] = hass.bus.async_listen_once(
            EVENT_HOMEASSISTANT_STOP, _async_on_stop
        )
    return domain_data["controller"]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up Tuya PTZ from YAML and register services."""
    _ensure_controller(hass)
    async_setup_services(hass)

    if DOMAIN in config and not hass.config_entries.async_entries(DOMAIN):
        hass.async_create_task(
            hass.config_entries.flow.async_init(
                DOMAIN,
                context={"source": SOURCE_IMPORT},
                data={},
            )
        )

    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Tuya PTZ from a config entry."""
    _ensure_controller(hass)
    async_setup_services(hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a Tuya PTZ config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok and DOMAIN in hass.data:
        controller: TuyaPTZController | None = hass.data[DOMAIN].get("controller")
        if controller is not None:
            await controller.async_shutdown()
    return unload_ok
