"""Solisart switch entities."""

from __future__ import annotations

import logging

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.typing import ConfigType, DiscoveryInfoType
from homeassistant.helpers.update_coordinator import (
    CoordinatorEntity,
    DataUpdateCoordinator,
)

from .const import (
    BOOST_OFF,
    BOOST_ON,
    DOMAIN,
    HOLIDAY_MODE,
    SWITCH_ENTITIES,
    SWITCH_IS_ON,
)

_LOGGER = logging.getLogger(__name__)

DEFAULT_NAME = "Solisart"


async def async_setup_platform(
    hass: HomeAssistant,
    config: ConfigType,
    add_entities: AddEntitiesCallback,
    discovery_info: DiscoveryInfoType | None = None,
) -> None:
    """Set up the switch platform."""
    coordinator = hass.data[DOMAIN]["coordinator"]

    switches = []
    for switch_entry in SWITCH_ENTITIES:
        switches.append(
            SolisartSwitch(
                coordinator,
                switch_entry[0],
                switch_entry[1],
                switch_entry[2],
                switch_entry[3],
                switch_entry[4],
                switch_entry[5],
            )
        )

    add_entities(switches, True)


class SolisartHolidayModeSwitch(CoordinatorEntity, SwitchEntity):
    """Switch for the holiday mode."""

    def __init__(self, coordinator: DataUpdateCoordinator) -> None:
        """Initialize the switch."""
        super().__init__(coordinator)
        self._attr_name = "Mode vacances Solisart"
        self._name = self._attr_name
        self._attr_icon = "mdi:home-export-outline"

    @property
    def name(self) -> str:
        """Return the name of the switch."""
        return self._name

    @property
    def unique_id(self) -> str:
        """Return a unique, Home Assistant friendly identifier for this entity."""
        return self._attr_name  # TODO: find how to get better HA ids

    @property
    def is_on(self) -> bool:
        """Return the state of the switch."""
        return self.coordinator.data[HOLIDAY_MODE] == SWITCH_IS_ON

    async def async_turn_on(self, **kwargs) -> None:
        """Turn the switch on."""
        solisart = self.hass.data[DOMAIN]["solisart"]
        await solisart.push_data([[HOLIDAY_MODE, BOOST_ON]])
        await self.coordinator.async_refresh()

    async def async_turn_off(self, **kwargs) -> None:
        """Turn the switch off."""
        solisart = self.hass.data[DOMAIN]["solisart"]
        await solisart.push_data([[HOLIDAY_MODE, BOOST_OFF]])


class SolisartSwitch(CoordinatorEntity, SwitchEntity):
    """Generic switch exposed by Solisart."""

    def __init__(
        self,
        coordinator: DataUpdateCoordinator,
        name: str,
        icon: str,
        id: int,
        value_is_on: str,
        value_turn_on: str,
        value_turn_off: str,
    ) -> None:
        """Initialize the switch."""
        super().__init__(coordinator)
        self._attr_name = name
        self._name = self._attr_name
        self._attr_icon = icon
        self._solisart_id = id
        self._value_is_on = value_is_on
        self._value_turn_on = value_turn_on
        self._value_turn_off = value_turn_off

    @property
    def name(self) -> str:
        """Return the name of the switch."""
        return self._name

    @property
    def unique_id(self) -> str:
        """Return a unique, Home Assistant friendly identifier for this entity."""
        return self._attr_name  # TODO: find how to get better HA ids

    @property
    def is_on(self) -> bool:
        """Return the state of the switch."""
        return self.coordinator.data[self._solisart_id] == self._value_is_on

    async def async_turn_on(self, **kwargs) -> None:
        """Send the turn on command to the server."""
        solisart = self.hass.data[DOMAIN]["solisart"]
        await solisart.push_data([[self._solisart_id, str(self._value_turn_on)]])

    async def async_turn_off(self, **kwargs) -> None:
        """Send the turn off command to the server."""
        solisart = self.hass.data[DOMAIN]["solisart"]
        await solisart.push_data([[self._solisart_id, str(self._value_turn_off)]])
