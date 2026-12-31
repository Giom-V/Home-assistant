"""PTZ command controller reusing Home Assistant's Core Tuya integration."""

from __future__ import annotations

import asyncio
import contextlib
import logging
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from .const import (
    DEFAULT_PULSE_SECONDS,
    DIRECTIONS,
    DP_PTZ_CONTROL,
    DP_PTZ_STOP,
    TUYA_DOMAIN,
)

_LOGGER = logging.getLogger(__name__)


def supports_ptz(device: Any) -> bool:
    """Return True if a Tuya SDK device exposes ptz_control and ptz_stop."""
    functions = getattr(device, "function", None)
    status_range = getattr(device, "status_range", None)
    specs: set[str] = set()
    if isinstance(functions, dict):
        specs.update(functions.keys())
    if isinstance(status_range, dict):
        specs.update(status_range.keys())
    return DP_PTZ_CONTROL in specs and DP_PTZ_STOP in specs


class TuyaPTZController:
    """Coordinate Tuya Cloud PTZ start, pulse, and guaranteed stop commands."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the controller."""
        self.hass = hass
        self._pulse_tasks: dict[str, asyncio.Task[None]] = {}
        self._superseded: set[asyncio.Task[None]] = set()

    def iter_ptz_devices(self) -> list[Any]:
        """Return all loaded Tuya devices supporting PTZ control."""
        seen: set[str] = set()
        result: list[Any] = []
        for entry in self.hass.config_entries.async_loaded_entries(TUYA_DOMAIN):
            runtime_data = getattr(entry, "runtime_data", None)
            manager = getattr(runtime_data, "manager", None)
            device_map = getattr(manager, "device_map", None)
            if not isinstance(device_map, dict):
                continue
            for dev_id, device in device_map.items():
                if dev_id not in seen and supports_ptz(device):
                    seen.add(dev_id)
                    result.append(device)
        return result

    def find_tuya_device(
        self, tuya_device_id: str
    ) -> tuple[Any, Any] | tuple[None, None]:
        """Locate the loaded Tuya manager and SDK device by Tuya device ID."""
        for entry in self.hass.config_entries.async_loaded_entries(TUYA_DOMAIN):
            runtime_data = getattr(entry, "runtime_data", None)
            manager = getattr(runtime_data, "manager", None)
            if manager is None:
                continue
            device_map = getattr(manager, "device_map", None)
            if isinstance(device_map, dict) and tuya_device_id in device_map:
                return manager, device_map[tuya_device_id]
            devices = getattr(runtime_data, "devices", None)
            if isinstance(devices, dict) and tuya_device_id in devices:
                wrapped = devices[tuya_device_id]
                return manager, getattr(wrapped, "sdk_device", wrapped)
        return None, None

    async def async_send_command(
        self, tuya_device_id: str, code: str, value: Any
    ) -> None:
        """Send a single DP command through the Core Tuya manager."""
        manager, device = self.find_tuya_device(tuya_device_id)
        if manager is None or device is None:
            raise HomeAssistantError(
                f"Tuya PTZ camera {tuya_device_id} is not available"
            )
        if not getattr(device, "online", True):
            raise HomeAssistantError(f"Tuya PTZ camera {tuya_device_id} is offline")
        await self.hass.async_add_executor_job(
            manager.send_commands,
            tuya_device_id,
            [{"code": code, "value": value}],
        )

    async def _async_cancel_pulse(
        self, tuya_device_id: str, *, supersede: bool
    ) -> None:
        """Cancel an in-flight pulse task for a camera."""
        prev = self._pulse_tasks.pop(tuya_device_id, None)
        if prev is None or prev.done():
            return
        if supersede:
            self._superseded.add(prev)
        prev.cancel()
        with contextlib.suppress(asyncio.CancelledError, HomeAssistantError):
            await prev

    async def async_start(self, tuya_device_id: str, direction: str) -> None:
        """Start continuous PTZ movement until async_stop is called."""
        if direction not in DIRECTIONS:
            raise HomeAssistantError(f"Unsupported PTZ direction: {direction}")
        await self._async_cancel_pulse(tuya_device_id, supersede=True)
        await self.async_send_command(
            tuya_device_id, DP_PTZ_CONTROL, DIRECTIONS[direction]
        )

    async def async_stop(self, tuya_device_id: str) -> None:
        """Stop PTZ movement immediately."""
        await self._async_cancel_pulse(tuya_device_id, supersede=True)
        await self.async_send_command(tuya_device_id, DP_PTZ_STOP, True)

    async def async_pulse(
        self,
        tuya_device_id: str,
        direction: str,
        duration: float | None = None,
    ) -> None:
        """Rotate in the requested direction for a short pulse, then guarantee stop."""
        if direction not in DIRECTIONS:
            raise HomeAssistantError(f"Unsupported PTZ direction: {direction}")
        step_seconds = DEFAULT_PULSE_SECONDS if duration is None else duration

        await self._async_cancel_pulse(tuya_device_id, supersede=True)
        await self.async_send_command(
            tuya_device_id, DP_PTZ_CONTROL, DIRECTIONS[direction]
        )

        async def _stop_after_delay() -> None:
            current = asyncio.current_task()
            try:
                await asyncio.sleep(step_seconds)
            finally:
                if (
                    current is not None
                    and self._pulse_tasks.get(tuya_device_id) is current
                ):
                    self._pulse_tasks.pop(tuya_device_id, None)
                if current is not None and current in self._superseded:
                    self._superseded.discard(current)
                else:
                    try:
                        await asyncio.shield(
                            self.async_send_command(tuya_device_id, DP_PTZ_STOP, True)
                        )
                    except Exception:
                        _LOGGER.warning(
                            "Failed to send ptz_stop for Tuya camera %s",
                            tuya_device_id,
                            exc_info=True,
                        )

        task = self.hass.async_create_task(_stop_after_delay())
        self._pulse_tasks[tuya_device_id] = task
        with contextlib.suppress(asyncio.CancelledError):
            await task

    async def async_shutdown(self) -> None:
        """Cancel all active pulse tasks while ensuring ptz_stop is sent."""
        device_ids = list(self._pulse_tasks.keys())
        for dev_id in device_ids:
            await self._async_cancel_pulse(dev_id, supersede=False)
