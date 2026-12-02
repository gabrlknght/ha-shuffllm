"""ShuffLLM: your model rankings in Home Assistant.

Reads a running ShuffLLM app (the scoreboard and its change events)
and serves a dashboard card that draws the same images as the app's Share
dialog.
"""

from __future__ import annotations

import json
import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .api import ShuffllmClient
from .const import CARD_FILE, CONF_TOKEN, CONF_URL, CONF_VERIFY_SSL, DOMAIN, FRONTEND_URL
from .coordinator import ShuffllmConfigEntry, ShuffllmCoordinator

_LOGGER = logging.getLogger(__name__)

PLATFORMS = [Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the card and load it on every dashboard, once per start."""
    frontend = Path(__file__).parent / "frontend"
    manifest = await hass.async_add_executor_job((Path(__file__).parent / "manifest.json").read_text)
    version = json.loads(manifest)["version"]
    await hass.http.async_register_static_paths(
        [StaticPathConfig(FRONTEND_URL, str(frontend), cache_headers=True)]
    )
    # The version in the URL makes browsers fetch the new card after an update.
    add_extra_js_url(hass, f"{FRONTEND_URL}/{CARD_FILE}?v={version}")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ShuffllmConfigEntry) -> bool:
    session = async_get_clientsession(hass, verify_ssl=entry.data.get(CONF_VERIFY_SSL, True))
    client = ShuffllmClient(session, entry.data[CONF_URL], entry.data.get(CONF_TOKEN))
    coordinator = ShuffllmCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_create_background_task(
        hass, coordinator.listen_forever(), f"{DOMAIN} events {client.url}"
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ShuffllmConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
