"""PTZ button entities for Tuya cameras."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.config_entries import (
    SIGNAL_CONFIG_ENTRY_CHANGED,
    ConfigEntry,
    ConfigEntryChange,
    ConfigEntryState,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    DOMAIN,
    TUYA_DISCOVERY_NEW,
    TUYA_DOMAIN,
    TUYA_HA_SIGNAL_UPDATE_ENTITY,
)
from .controller import TuyaPTZController


@dataclass(frozen=True, kw_only=True)
class TuyaPTZButtonDescription(ButtonEntityDescription):
    """Describe a Tuya PTZ directional or stop button."""

    direction: str | None


PTZ_BUTTONS: tuple[TuyaPTZButtonDescription, ...] = (
    TuyaPTZButtonDescription(
        key="ptz_left",
        translation_key="ptz_left",
        icon="mdi:arrow-left",
        direction="left",
    ),
    TuyaPTZButtonDescription(
        key="ptz_up",
        translation_key="ptz_up",
        icon="mdi:arrow-up",
        direction="up",
    ),
    TuyaPTZButtonDescription(
        key="ptz_down",
        translation_key="ptz_down",
        icon="mdi:arrow-down",
        direction="down",
    ),
    TuyaPTZButtonDescription(
        key="ptz_right",
        translation_key="ptz_right",
        icon="mdi:arrow-right",
        direction="right",
    ),
    TuyaPTZButtonDescription(
        key="ptz_stop",
        translation_key="ptz_stop",
        icon="mdi:stop",
        direction=None,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up Tuya PTZ buttons for all PTZ-capable Tuya cameras."""
    controller: TuyaPTZController = hass.data[DOMAIN]["controller"]
    discovered_device_ids: set[str] = set()

    @callback
    def _async_discover(*_args: Any) -> None:
        new_entities: list[TuyaPTZButton] = []
        for device in controller.iter_ptz_devices():
            dev_id = getattr(device, "id", None)
            if not dev_id or dev_id in discovered_device_ids:
                continue
            discovered_device_ids.add(dev_id)
            dev_name = getattr(device, "name", None) or dev_id
            new_entities.extend(
                TuyaPTZButton(hass, controller, dev_id, dev_name, description)
                for description in PTZ_BUTTONS
            )
        if new_entities:
            async_add_entities(new_entities)

    @callback
    def _async_on_config_entry_changed(
        _change: ConfigEntryChange, changed_entry: ConfigEntry
    ) -> None:
        if (
            changed_entry.domain == TUYA_DOMAIN
            and changed_entry.state is ConfigEntryState.LOADED
        ):
            _async_discover()

    _async_discover()

    entry.async_on_unload(
        async_dispatcher_connect(hass, TUYA_DISCOVERY_NEW, _async_discover)
    )
    entry.async_on_unload(
        async_dispatcher_connect(
            hass, SIGNAL_CONFIG_ENTRY_CHANGED, _async_on_config_entry_changed
        )
    )


class TuyaPTZButton(ButtonEntity):
    """Button entity sending a short Tuya PTZ step or stop command."""

    _attr_has_entity_name = True
    entity_description: TuyaPTZButtonDescription

    def __init__(
        self,
        hass: HomeAssistant,
        controller: TuyaPTZController,
        tuya_device_id: str,
        device_name: str,
        description: TuyaPTZButtonDescription,
    ) -> None:
        """Initialize the PTZ button."""
        self._controller = controller
        self._tuya_device_id = tuya_device_id
        self.entity_description = description
        self._attr_unique_id = f"{DOMAIN}_{tuya_device_id}_{description.key}"

        existing_device = dr.async_get(hass).async_get_device(
            identifiers={(TUYA_DOMAIN, tuya_device_id)}
        )
        if existing_device is not None:
            self.device_entry = existing_device
        else:
            self._attr_device_info = DeviceInfo(
                identifiers={(DOMAIN, tuya_device_id)},
                name=device_name,
                manufacturer="Tuya",
            )

    @property
    def available(self) -> bool:
        """Return True if the underlying Tuya camera is loaded and online."""
        _, device = self._controller.find_tuya_device(self._tuya_device_id)
        return bool(device is not None and getattr(device, "online", True))

    async def async_added_to_hass(self) -> None:
        """Subscribe to Tuya device updates and entry state changes."""
        await super().async_added_to_hass()

        @callback
        def _async_update_state(*_args: Any) -> None:
            self.async_write_ha_state()

        @callback
        def _async_entry_changed(
            _change: ConfigEntryChange, changed_entry: ConfigEntry
        ) -> None:
            if changed_entry.domain == TUYA_DOMAIN:
                self.async_write_ha_state()

        self.async_on_remove(
            async_dispatcher_connect(
                self.hass,
                f"{TUYA_HA_SIGNAL_UPDATE_ENTITY}_{self._tuya_device_id}",
                _async_update_state,
            )
        )
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass,
                SIGNAL_CONFIG_ENTRY_CHANGED,
                _async_entry_changed,
            )
        )

    async def async_press(self) -> None:
        """Execute a short PTZ rotation pulse or stop immediately."""
        if self.entity_description.direction is None:
            await self._controller.async_stop(self._tuya_device_id)
            return
        await self._controller.async_pulse(
            self._tuya_device_id,
            self.entity_description.direction,
        )
