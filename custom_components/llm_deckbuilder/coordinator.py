"""Keeps the scoreboard current: the app's event stream, plus a slow poll."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import DeckbuilderAuthError, DeckbuilderClient, DeckbuilderError
from .const import DOMAIN, POLL_INTERVAL, RETRY_MAX

_LOGGER = logging.getLogger(__name__)

type DeckbuilderConfigEntry = ConfigEntry[DeckbuilderCoordinator]


class DeckbuilderCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Holds the latest /api/scoreboard."""

    config_entry: DeckbuilderConfigEntry

    def __init__(self, hass: HomeAssistant, entry: DeckbuilderConfigEntry, client: DeckbuilderClient) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=DOMAIN,
            update_interval=POLL_INTERVAL,
            always_update=False,  # entities update only when the scoreboard changed
        )
        self.client = client

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            return await self.client.scoreboard()
        except DeckbuilderAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except DeckbuilderError as err:
            raise UpdateFailed(f"Can't reach LLM Deckbuilder at {self.client.url}: {err}") from err

    async def _on_revision(self, revision: str) -> None:
        # The app sends one only when the scoreboard really changed (it
        # waits for a burst of edits to settle), so fetch right away: the
        # debounced async_request_refresh could hold it back 10 seconds.
        # The stream also starts with the current revision, which catches
        # up on anything missed while it was down. After an outage the
        # revision is often the same as before, but the sensors are still
        # unavailable: refresh then too, or they'd wait for the next poll.
        if not self.last_update_success or not self.data or self.data.get("revision") != revision:
            await self.async_refresh()

    async def listen_forever(self) -> None:
        """Follow the app's events; reconnect with a short, growing pause."""
        delay = 2
        while True:
            try:
                await self.client.listen(self._on_revision)
                delay = 2  # the app closed it cleanly (restart): come back quickly
            except asyncio.CancelledError:
                raise
            except DeckbuilderAuthError:
                # The poll will notice too and start reauthentication
                delay = 300
            except Exception as err:  # noqa: BLE001 - any failure just means retry later
                _LOGGER.debug("Event stream from %s ended: %s", self.client.url, err)
                delay = min(delay * 2, RETRY_MAX)
            # The stream is down: ask the app now, so the sensors (and the
            # card's offline row) show it within seconds, not at the next poll.
            # If the app is just restarting, this finds it back up.
            if self.last_update_success:
                await self.async_refresh()
            await asyncio.sleep(delay)
