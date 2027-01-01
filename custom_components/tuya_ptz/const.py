"""Constants for the Tuya PTZ integration."""

DOMAIN = "tuya_ptz"
TUYA_DOMAIN = "tuya"

TUYA_DISCOVERY_NEW = "tuya_discovery_new"
TUYA_HA_SIGNAL_UPDATE_ENTITY = "tuya_entry_update"

DP_PTZ_CONTROL = "ptz_control"
DP_PTZ_STOP = "ptz_stop"

DEFAULT_PULSE_SECONDS = 0.40

DIRECTIONS: dict[str, str] = {
    "up": "0",
    "up_right": "1",
    "right": "2",
    "down_right": "3",
    "down": "4",
    "down_left": "5",
    "left": "6",
    "up_left": "7",
}
