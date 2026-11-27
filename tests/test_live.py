"""Against a real LLM Deckbuilder app, reached over the LAN so the token is
required. Start one first, listening on the network:

    HOST=0.0.0.0 PORT=9913 llm-deckbuilder        (from this repo: any build)

    DECK_URL=http://192.168.x.y:9913 pytest tests/test_live.py

Skipped when DECK_URL isn't set.
"""

from __future__ import annotations

import asyncio
import json
import os
import urllib.request

import pytest

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType

from custom_components.llm_deckbuilder.const import DOMAIN

DECK_URL = os.environ.get("DECK_URL", "")
pytestmark = pytest.mark.skipif(not DECK_URL, reason="set DECK_URL to a running app")


@pytest.fixture(autouse=True)
def _network(socket_enabled):
    """These tests talk to a real app on the LAN."""
    import pytest_socket
    from urllib.parse import urlparse

    pytest_socket.socket_allow_hosts([urlparse(DECK_URL).hostname, "127.0.0.1"], allow_unix_socket=True)
    yield

# Making and revoking tokens works only from the app's own machine, so the
# tests do it over loopback, on the same port.
LOCAL = "http://127.0.0.1:" + DECK_URL.rsplit(":", 1)[-1].strip("/") if DECK_URL else ""


def _local(method: str, path: str, body: dict | None = None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(LOCAL + path, method=method, data=data)
    if data:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=10) as resp:
        raw = resp.read()
        return json.loads(raw) if raw else None


def make_token() -> str:
    return _local("POST", "/api/integration")["token"]


async def test_flow_needs_the_token(hass: HomeAssistant) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM

    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"url": DECK_URL, "token": "ldb_ro_wrong"})
    assert result["errors"] == {"base": "invalid_auth"}

    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"url": "http://127.0.0.1:1", "token": ""})
    assert result["errors"] == {"base": "cannot_connect"}

    token = await hass.async_add_executor_job(make_token)
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"url": DECK_URL.rstrip("/") + "/", "token": token})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {"url": DECK_URL.rstrip("/"), "token": token}
    await hass.async_block_till_done()

    # The same app twice: refused
    again = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    again = await hass.config_entries.flow.async_configure(again["flow_id"], {"url": DECK_URL, "token": token})
    assert again["type"] is FlowResultType.ABORT and again["reason"] == "already_configured"


async def _setup(hass: HomeAssistant) -> config_entries.ConfigEntry:
    token = await hass.async_add_executor_job(make_token)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"url": DECK_URL, "token": token})
    await hass.async_block_till_done()
    return result["result"]


def _sensor(hass: HomeAssistant, key: str):
    from homeassistant.helpers import entity_registry as er

    entry = hass.config_entries.async_entries(DOMAIN)[0]
    ent_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}")
    return hass.states.get(ent_id), ent_id


async def test_sensors_and_live_updates(hass: HomeAssistant) -> None:
    await _setup(hass)
    board = await hass.async_add_executor_job(_local, "GET", "/api/scoreboard")

    top, top_id = _sensor(hass, "top_model")
    assert top_id == "sensor.llm_deckbuilder_top_model"  # the id the app's card YAML uses
    leader = next(m for m in board["models"] if m["approved"] is True and m["place"] == 1)
    assert top.state == leader["name"]
    assert len(top.attributes["models"]) == board["stats"]["total"]
    assert top.attributes["app_url"] == DECK_URL.rstrip("/")
    kept, _ = _sensor(hass, "kept")
    assert int(kept.state) == board["stats"]["kept"]

    # A change in the app reaches Home Assistant through the event stream,
    # well before the 5-minute poll.
    card = await hass.async_add_executor_job(
        _local, "POST", "/api/models", {"name": "ha-test-model", "rating": 5, "approved": True}
    )
    try:
        for _ in range(50):
            await asyncio.sleep(0.1)
            await hass.async_block_till_done()
            kept, _ = _sensor(hass, "kept")
            if int(kept.state) == board["stats"]["kept"] + 1:
                break
        assert int(kept.state) == board["stats"]["kept"] + 1, "the change didn't arrive within 5 s"
        top, _ = _sensor(hass, "top_model")
        assert any(m["name"] == "ha-test-model" for m in top.attributes["models"])
    finally:
        await hass.async_add_executor_job(_local, "DELETE", f"/api/models/{card['id']}")

    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


async def test_revoked_token_asks_for_a_new_one(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    await hass.async_add_executor_job(_local, "DELETE", "/api/integration")
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done()
    flows = hass.config_entries.flow.async_progress()
    assert any(f["context"].get("source") == config_entries.SOURCE_REAUTH for f in flows)

    reauth = next(f for f in flows if f["context"].get("source") == config_entries.SOURCE_REAUTH)
    token = await hass.async_add_executor_job(make_token)
    result = await hass.config_entries.flow.async_configure(reauth["flow_id"], {"token": token})
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "reauth_successful"
    assert entry.data["token"] == token
    await hass.async_block_till_done()  # the entry reloads with the new token
    assert entry.state is config_entries.ConfigEntryState.LOADED
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


async def test_card_is_served(hass: HomeAssistant, hass_client) -> None:
    from homeassistant.setup import async_setup_component

    assert await async_setup_component(hass, "http", {})
    await _setup(hass)
    client = await hass_client()
    resp = await client.get("/llm_deckbuilder_static/llm-deckbuilder-card.js")
    assert resp.status == 200
    assert "customElements.define('llm-deckbuilder-card'" in await resp.text()
    resp = await client.get("/llm_deckbuilder_static/assets/makers/qwen.svg")
    assert resp.status == 200
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


# The app restarting: the sensors go unavailable within seconds and come back
# by themselves, with the same token. Needs the app's binary, since the test
# stops and starts its own copy (on DECK_URL's address, port 9914):
#   DECK_BIN=path/to/llm-deckbuilder DECK_URL=http://192.168.x.y:9913 pytest
DECK_BIN = os.environ.get("DECK_BIN", "")


async def test_app_restart_recovers(hass: HomeAssistant, tmp_path) -> None:
    if not DECK_BIN:
        pytest.skip("set DECK_BIN to the app's binary")
    import subprocess
    import time
    from urllib.parse import urlparse

    from custom_components.llm_deckbuilder import coordinator as coord

    host, port = urlparse(DECK_URL).hostname, 9914
    url, local = f"http://{host}:{port}", f"http://127.0.0.1:{port}"
    env = {**os.environ, "HOST": "0.0.0.0", "PORT": str(port), "DB_DIR": str(tmp_path), "HOME": str(tmp_path),
           "NO_BROWSER": "1", "APP_WINDOW": "0", "OLLAMA_URL": "off", "LMSTUDIO_URL": "off"}

    def start():
        p = subprocess.Popen([DECK_BIN], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(100):
            try:
                urllib.request.urlopen(local + "/api/version", timeout=1)
                return p
            except OSError:
                time.sleep(0.1)
        raise RuntimeError("the app didn't start")

    def stop(p):
        p.terminate()
        p.wait(10)

    async def wait_for(check, limit):
        t0 = time.monotonic()
        while time.monotonic() - t0 < limit:
            await asyncio.sleep(0.2)
            await hass.async_block_till_done()
            st = hass.states.get("sensor.llm_deckbuilder_top_model")
            if st and check(st):
                return time.monotonic() - t0
        return None

    import pytest_socket
    pytest_socket.socket_allow_hosts([host, "127.0.0.1"], allow_unix_socket=True)
    app = await hass.async_add_executor_job(start)
    try:
        def seed():
            req = urllib.request.Request(local + "/api/models", method="POST", data=json.dumps({"name": "restart-model", "rating": 4, "approved": True}).encode())
            req.add_header("Content-Type", "application/json")
            urllib.request.urlopen(req, timeout=5)
            req = urllib.request.Request(local + "/api/integration", method="POST")
            with urllib.request.urlopen(req, timeout=5) as r:
                return json.loads(r.read())["token"]
        token = await hass.async_add_executor_job(seed)
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"url": url, "token": token})
        entry = result["result"]
        assert await wait_for(lambda s: s.state == "restart-model", 10) is not None

        await hass.async_add_executor_job(stop, app)
        took = await wait_for(lambda s: s.state == "unavailable", 15)
        assert took is not None and took < 10, f"went offline after {took} s"
        print(f"\noffline after {took:.1f} s")

        await asyncio.sleep(3)  # down for a little while, as a restart can be
        app = await hass.async_add_executor_job(start)
        took = await wait_for(lambda s: s.state == "restart-model" and s.attributes.get("models"), coord.RETRY_MAX + 10)
        assert took is not None, "never came back"
        assert entry.state is config_entries.ConfigEntryState.LOADED  # same token, no reauthentication
        assert not [f for f in hass.config_entries.flow.async_progress() if f["context"].get("source") == config_entries.SOURCE_REAUTH]
        print(f"\nback {took:.1f} s after the app started")
        assert await hass.config_entries.async_unload(entry.entry_id)
        await hass.async_block_till_done()
    finally:
        await hass.async_add_executor_job(stop, app)
