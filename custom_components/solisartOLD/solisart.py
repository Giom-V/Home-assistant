"""All Solisart related logic."""

from __future__ import annotations

import asyncio
import base64
import logging
import re

from lxml import etree
import requests

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.update_coordinator import UpdateFailed

from .const import SOLISART_ID, URL, URL_DATA, URL_UPDATE

_LOGGER = logging.getLogger(__name__)

REQUEST_TIMEOUT = 15


def encodeXML(values: list[list[int | str]]) -> str:
    """Encode values to XML.

    Args:
        values: A list of values to encode. Each value is a list containing the ID and the value.

    Returns:
        The base64 encoded XML string.
    """
    xml = "<valeurs>"
    for value in values:
        xml += '<valeur donnee="'
        xml += str(value[0])
        xml += '" valeur="'
        xml += base64.b64encode(bytes(str(value[1]), "utf-8")).decode("utf-8")
        xml += '" />'
    xml += "</valeurs>"
    return base64.b64encode(bytes(xml, "utf-8")).decode("utf-8")


def decodeValue(value: str) -> str:
    """Decode value from Solisart.

    Args:
        value: The value to decode.

    Returns:
        The decoded value.
    """
    return value.replace(" ", "").replace("pC", "").replace("F-", "").replace("dC", "")


def _parse_xml_response(response_text: str) -> tuple[bool, etree._Element | None, str]:
    """Parse a Solisart XML response and verify its status attribute.

    Args:
        response_text: Raw HTTP response body from Solisart.

    Returns:
        A tuple (is_success, xml_root, error_message).
    """
    stripped = response_text.strip()
    if (
        not stripped.startswith("<?xml")
        or "connexion" in stripped
        or "mot de passe" in stripped
    ):
        return False, None, "Invalid or unauthenticated response (not XML)"

    try:
        xml_body = "\n".join(stripped.split("\n")[1:])
        xml_root = etree.fromstring(xml_body)  # noqa: S320
    except etree.ParseError as err:
        return False, None, f"XML parse error: {err}"

    statut = xml_root.get("statut")
    if statut == "echec":
        msg_b64 = xml_root.get("message", "")
        if msg_b64:
            try:
                err_msg = base64.b64decode(msg_b64).decode("utf-8", errors="ignore")
            except Exception:
                err_msg = msg_b64
        else:
            err_msg = "Solisart server returned statut='echec'"
        return False, xml_root, err_msg

    return True, xml_root, ""


class Solisart:
    """Encapsulates logic for retrieving and writing data to Solisart."""

    def __init__(
        self, user: str, password: str, hass: HomeAssistant, session: requests.Session
    ):
        """Initialize Solisart.

        Args:
            user: The username.
            password: The password.
            hass: The Home Assistant instance.
            session: The requests session.
        """
        self._username = user
        self._password = password
        self._hass = hass
        self._session = session
        self.solisart_id = None
        self._lock = asyncio.Lock()

    async def log_in_to_get_cookie(self) -> bool:
        """Log in to renew the session cookie.

        Returns:
            True if successful.
        """
        payload = {
            "id": self._username,
            "pass": self._password,
            "ihm": "admin",
            "connexion": "Se connecter",
        }
        files = []
        headers = {}

        session = self._session
        try:
            response = await self._hass.async_add_executor_job(
                lambda: session.request(
                    "POST",
                    URL,
                    headers=headers,
                    data=payload,
                    files=files,
                    timeout=REQUEST_TIMEOUT,
                )
            )
        except requests.exceptions.RequestException as err:
            _LOGGER.error("Solisart login request failed: %s", err)
            return False

        if response.status_code != 200:
            _LOGGER.error(
                "Solisart login failed with HTTP status %s", response.status_code
            )
            return False

        match = re.search(r"id=([a-zA-Z0-9]+)", response.url)
        if match:
            solisart_id_plain = match.group(1)
            self.solisart_id = base64.b64encode(
                solisart_id_plain.encode("utf-8")
            ).decode("utf-8")
        else:
            self.solisart_id = SOLISART_ID

        return True

    async def fetch_data(self) -> dict[int, str]:
        """Fetch data from Solisart.

        Returns:
            The fetched data dictionary keyed by Solisart integer ID.
        """
        async with self._lock:
            if not self.solisart_id:
                if not await self.log_in_to_get_cookie():
                    raise UpdateFailed(
                        "Failed to authenticate with Solisart API during initial fetch"
                    )

            payload = {
                "id": self.solisart_id or SOLISART_ID,
                "heure": "0",
                "periode": "0",
            }
            files = []
            headers = {}
            session = self._session

            try:
                response = await self._hass.async_add_executor_job(
                    lambda: session.request(
                        "POST",
                        URL_DATA,
                        headers=headers,
                        data=payload,
                        files=files,
                        timeout=REQUEST_TIMEOUT,
                    )
                )
                response.raise_for_status()
            except requests.exceptions.RequestException as err:
                raise UpdateFailed(f"Error communicating with API: {err}") from err

            ok, xml_root, err_msg = _parse_xml_response(response.text)
            if not ok or xml_root is None:
                _LOGGER.warning(
                    "Solisart session expired or invalid response during fetch_data (%s), re-authenticating...",
                    err_msg,
                )
                if not await self.log_in_to_get_cookie():
                    raise UpdateFailed("Failed to re-authenticate with Solisart API")

                payload["id"] = self.solisart_id or SOLISART_ID
                try:
                    response = await self._hass.async_add_executor_job(
                        lambda: session.request(
                            "POST",
                            URL_DATA,
                            headers=headers,
                            data=payload,
                            files=files,
                            timeout=REQUEST_TIMEOUT,
                        )
                    )
                    response.raise_for_status()
                except requests.exceptions.RequestException as err:
                    raise UpdateFailed(
                        f"Error communicating with API after re-auth: {err}"
                    ) from err

                ok, xml_root, err_msg = _parse_xml_response(response.text)
                if not ok or xml_root is None:
                    raise UpdateFailed(
                        f"Failed to fetch valid data from Solisart after re-auth: {err_msg}"
                    )

            data = {}
            for value in xml_root.iter("valeur"):
                data[int(value.get("donnee"))] = base64.b64decode(
                    value.get("valeur")
                ).decode("utf-8")
            return data

    async def push_data(self, values: list[list[int | str]]) -> bool:
        """Send updated parameter values to the Solisart API.

        Automatically verifies the XML response status, re-authenticates if the
        PHP session cookie has expired, retries once, and logs/raises on failure.

        Args:
            values: List of [donnee_id, value_str] pairs to write.

        Returns:
            True if the command was accepted by Solisart.

        Raises:
            HomeAssistantError: If the write fails after re-authentication.
        """
        async with self._lock:
            if not self.solisart_id:
                if not await self.log_in_to_get_cookie():
                    _LOGGER.error(
                        "Failed to authenticate with Solisart API before writing %s",
                        values,
                    )
                    raise HomeAssistantError(
                        "Failed to authenticate with Solisart API"
                    )

            payload = {
                "id": self.solisart_id or SOLISART_ID,
                "xml": encodeXML(values),
            }
            headers = {}
            session = self._session

            try:
                response = await self._hass.async_add_executor_job(
                    lambda: session.request(
                        "POST",
                        URL_UPDATE,
                        headers=headers,
                        data=payload,
                        timeout=REQUEST_TIMEOUT,
                    )
                )
                response.raise_for_status()
                ok, _, err_msg = _parse_xml_response(response.text)
            except requests.exceptions.RequestException as err:
                _LOGGER.warning(
                    "Solisart write request error (%s) for %s, re-authenticating and retrying...",
                    err,
                    values,
                )
                ok, err_msg = False, str(err)

            if not ok:
                _LOGGER.warning(
                    "Solisart write rejected (%s) for %s, refreshing session cookie and retrying...",
                    err_msg,
                    values,
                )
                if not await self.log_in_to_get_cookie():
                    _LOGGER.error(
                        "Failed to re-authenticate with Solisart API during write for %s",
                        values,
                    )
                    raise HomeAssistantError(
                        "Failed to re-authenticate with Solisart API"
                    )

                payload["id"] = self.solisart_id or SOLISART_ID
                try:
                    response = await self._hass.async_add_executor_job(
                        lambda: session.request(
                            "POST",
                            URL_UPDATE,
                            headers=headers,
                            data=payload,
                            timeout=REQUEST_TIMEOUT,
                        )
                    )
                    response.raise_for_status()
                except requests.exceptions.RequestException as err:
                    _LOGGER.error(
                        "Solisart write request failed after re-auth for %s: %s",
                        values,
                        err,
                    )
                    raise HomeAssistantError(
                        f"Error communicating with Solisart API: {err}"
                    ) from err

                ok, _, err_msg = _parse_xml_response(response.text)
                if not ok:
                    _LOGGER.error(
                        "Solisart API rejected write command after re-auth for %s: %s",
                        values,
                        err_msg,
                    )
                    raise HomeAssistantError(
                        f"Solisart API rejected write command: {err_msg}"
                    )

            _LOGGER.debug("Solisart write succeeded for %s", values)
            return True
