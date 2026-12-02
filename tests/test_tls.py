"""An app behind HTTPS with a certificate Home Assistant doesn't trust
(self-signed, or a private CA such as Caddy's local one).

Runs on its own: a stand-in app on 127.0.0.1 with a fresh self-signed
certificate, no real ShuffLLM needed.
"""

from __future__ import annotations

import asyncio
import datetime
import ipaddress
import ssl
import threading
from unittest.mock import patch

from aiohttp import web
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID
import pytest

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType

from custom_components.shuffllm.const import DOMAIN

GOOD = "ldb_ro_good"


@pytest.fixture(autouse=True)
def _network(socket_enabled):
    import pytest_socket

    pytest_socket.socket_allow_hosts(["127.0.0.1"], allow_unix_socket=True)
    yield


def _self_signed(tmp_path) -> ssl.SSLContext:
    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "shuffllm test")])
    now = datetime.datetime.now(datetime.UTC)
    cert = (
        x509.CertificateBuilder()
        .subject_name(name)
        .issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - datetime.timedelta(minutes=1))
        .not_valid_after(now + datetime.timedelta(hours=1))
        .add_extension(x509.SubjectAlternativeName([x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]), critical=False)
        .sign(key, hashes.SHA256())
    )
    cert_file, key_file = tmp_path / "cert.pem", tmp_path / "key.pem"
    cert_file.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    key_file.write_bytes(
        key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
    )
    ctx = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
    ctx.load_cert_chain(cert_file, key_file)
    return ctx


@pytest.fixture
def https_app(tmp_path):
    """The stand-in app runs on its own thread and event loop: a client that
    rejects its certificate resets the handshake, which the server side logs,
    and Home Assistant's test loop would count that as a failure."""

    async def scoreboard(request: web.Request) -> web.Response:
        if request.headers.get("Authorization") != f"Bearer {GOOD}":
            return web.json_response({"error": "wrong or revoked token"}, status=401)
        return web.json_response({"app": "shuffllm", "revision": "1"})

    loop = asyncio.new_event_loop()
    loop.set_exception_handler(lambda loop, ctx: None)  # handshake resets are expected
    app = web.Application()
    app.router.add_get("/api/scoreboard", scoreboard)
    runner = web.AppRunner(app)

    async def start() -> int:
        await runner.setup()
        site = web.TCPSite(runner, "127.0.0.1", 0, ssl_context=_self_signed(tmp_path))
        await site.start()
        return site._server.sockets[0].getsockname()[1]

    thread = threading.Thread(target=loop.run_forever, daemon=True)
    thread.start()
    port = asyncio.run_coroutine_threadsafe(start(), loop).result(10)
    yield f"https://127.0.0.1:{port}"
    asyncio.run_coroutine_threadsafe(runner.cleanup(), loop).result(10)
    loop.call_soon_threadsafe(loop.stop)
    thread.join(10)
    loop.close()


async def test_untrusted_certificate_says_so(hass: HomeAssistant, https_app: str) -> None:
    flow = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert flow["type"] is FlowResultType.FORM
    assert "verify_ssl" in flow["data_schema"].schema
    # The address hint's examples come in as placeholders (hassfest bans URLs in strings)
    assert set(flow["description_placeholders"]) == {"http_example", "https_example"}

    # Verifying (the default): the certificate is named as the problem, not the network
    result = await hass.config_entries.flow.async_configure(flow["flow_id"], {"url": https_app, "token": GOOD})
    assert result["errors"] == {"base": "cert_untrusted"}

    # Not verifying: the app answers, so a wrong token is reported as one
    result = await hass.config_entries.flow.async_configure(
        flow["flow_id"], {"url": https_app, "token": "ldb_ro_wrong", "verify_ssl": False}
    )
    assert result["errors"] == {"base": "invalid_auth"}

    with patch("custom_components.shuffllm.async_setup_entry", return_value=True):
        result = await hass.config_entries.flow.async_configure(
            flow["flow_id"], {"url": https_app, "token": GOOD, "verify_ssl": False}
        )
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {"url": https_app, "token": GOOD, "verify_ssl": False}


async def test_reconfigure_keeps_the_choice(hass: HomeAssistant, https_app: str) -> None:
    from pytest_homeassistant_custom_component.common import MockConfigEntry

    # An entry from before 0.9.1 has no verify_ssl, and verifies
    entry = MockConfigEntry(domain=DOMAIN, unique_id=https_app, data={"url": https_app, "token": GOOD})
    entry.add_to_hass(hass)
    with patch("custom_components.shuffllm.async_setup_entry", return_value=True):
        flow = await entry.start_reconfigure_flow(hass)
        assert flow["data_schema"]({"url": https_app})["verify_ssl"] is True

        result = await hass.config_entries.flow.async_configure(flow["flow_id"], {"url": https_app})
        assert result["errors"] == {"base": "cert_untrusted"}

        result = await hass.config_entries.flow.async_configure(flow["flow_id"], {"url": https_app, "verify_ssl": False})
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "reconfigure_successful"
    assert entry.data == {"url": https_app, "token": GOOD, "verify_ssl": False}
