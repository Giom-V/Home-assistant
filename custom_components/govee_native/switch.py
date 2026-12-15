"""Discovered toggles and power switches for simple appliances and sockets."""

from __future__ import annotations

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import DOMAIN, ON_OFF, TOGGLE
from .entity import GoveeToggleEntity, readable


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities):
    coordinator = hass.data[DOMAIN][entry.entry_id]
    entities = []
    for d in coordinator.devices.values():
        if d.has(ON_OFF, "powerSwitch") and d.kind not in ("light", "fan", "air_purifier", "humidifier", "dehumidifier", "heater"):
            entities.append(GoveeSwitch(coordinator, d, ON_OFF, "powerSwitch", primary=True))
        for kind, instance in d.capabilities:
            if kind == TOGGLE:
                if instance in ("nativeMainPanel", "nativeRing") or (d.sku.upper() == "H1270" and instance == "mainLightToggle"):
                    continue
                if d.sku.upper() == "H1252" and instance in ("mainLightToggle", "backgroundLightToggle"):
                    continue
                if d.sku.upper() == "H7124" and instance == "displayToggle":
                    # A cached topic can outlive the configured Govee Home account.
                    display = GoveeDisplaySwitch(coordinator, d, kind, instance)
                    if coordinator.app is not None or coordinator.mqtt is not None or display.has_cloud_route:
                        entities.append(display)
                    continue
                entities.append(GoveeSwitch(coordinator, d, kind, instance))
    async_add_entities(entities)


class GoveeSwitch(GoveeToggleEntity, SwitchEntity):
    def __init__(self, coordinator, device, kind, instance, primary=False):
        super().__init__(coordinator, device, f"switch_{kind}_{instance}")
        self.kind, self.instance = kind, instance
        self._toggle_key = (kind, instance)
        self._attr_name = None if primary else readable(instance)

    async def async_turn_on(self, **kwargs):
        await self.async_write(self.kind, self.instance, 1)

    async def async_turn_off(self, **kwargs):
        await self.async_write(self.kind, self.instance, 0)


class GoveeDisplaySwitch(GoveeSwitch):
    """H7124 panel LEDs can have a different command route from fan power."""

    def __init__(self, coordinator, device, kind, instance):
        super().__init__(coordinator, device, kind, instance)
        self._attr_name = "Display"

    @property
    def has_cloud_route(self) -> bool:
        return (self.coordinator.api is not None and self.device.cloud_source
                and self._toggle_key in self.device.cloud_capabilities)

    @property
    def available(self) -> bool:
        if self.coordinator.mqtt_healthy(self.device):
            return True
        return self.has_cloud_route and super().available
