"""Talks to ShuffLLM: the scoreboard and its "deck changed" events.

Kept free of Home Assistant imports so it can be tested on its own.
"""

from __future__ import annotations

from collections.abc import Awaitable, Callable
import logging
from typing import Any

import aiohttp

_LOGGER = logging.getLogger(__name__)


class ShuffllmError(Exception):
    """The app couldn't be reached or answered with an error."""


class ShuffllmAuthError(ShuffllmError):
    """The token is wrong, revoked, or missing while the app needs one."""


class ShuffllmRateLimited(ShuffllmError):
    """Too many wrong tokens from this address in the last minute."""


class ShuffllmCertError(ShuffllmError):
    """The app answered over HTTPS with a certificate Home Assistant doesn't
    trust: self-signed, or from a private CA such as Caddy's local one."""


class ShuffllmClient:
    """Reads one ShuffLLM app."""

    def __init__(self, session: aiohttp.ClientSession, url: str, token: str | None) -> None:
        self._session = session
        self.url = normalize_url(url)
        self._token = token or None

    def _headers(self) -> dict[str, str]:
        # Always say we're a program, even without a token: the app then
        # never counts this connection as an open page.
        return {"Authorization": f"Bearer {self._token or '-'}"}

    async def scoreboard(self) -> dict[str, Any]:
        """GET /api/scoreboard."""
        try:
            async with self._session.get(
                f"{self.url}/api/scoreboard",
                headers=self._headers(),
                timeout=aiohttp.ClientTimeout(total=15),
            ) as resp:
                if resp.status in (401, 403):
                    raise ShuffllmAuthError(await _error_text(resp))
                if resp.status == 429:
                    raise ShuffllmRateLimited(await _error_text(resp))
                if resp.status != 200:
                    raise ShuffllmError(f"HTTP {resp.status}: {await _error_text(resp)}")
                data = await resp.json(content_type=None)
        except ShuffllmError:
            raise
        except aiohttp.ClientConnectorCertificateError as err:
            raise ShuffllmCertError(str(err)) from err
        except (TimeoutError, aiohttp.ClientError, ValueError) as err:
            raise ShuffllmError(str(err) or type(err).__name__) from err
        if not isinstance(data, dict) or data.get("app") not in ("shuffllm", "llm-deckbuilder"):
            raise ShuffllmError("that address doesn't answer like ShuffLLM")
        return data

    async def listen(self, on_revision: Callable[[str], Awaitable[None]]) -> None:
        """Follow /api/events until it ends, calling on_revision for each
        "deck" event. Raises when the stream can't be opened or drops."""
        async with self._session.get(
            f"{self.url}/api/events",
            headers={**self._headers(), "Accept": "text/event-stream"},
            timeout=aiohttp.ClientTimeout(total=None, sock_connect=15, sock_read=90),
        ) as resp:
            if resp.status in (401, 403):
                raise ShuffllmAuthError(await _error_text(resp))
            if resp.status != 200:
                raise ShuffllmError(f"HTTP {resp.status}")
            event, data = "", []
            async for raw in resp.content:
                line = raw.decode("utf-8", "replace").rstrip("\r\n")
                if line == "":
                    if event == "deck" and data:
                        await on_revision("\n".join(data))
                    event, data = "", []
                elif line.startswith(":"):
                    continue  # keep-alive comment, every 25 s
                elif line.startswith("event:"):
                    event = line[6:].strip()
                elif line.startswith("data:"):
                    data.append(line[5:].lstrip())


def normalize_url(url: str) -> str:
    """'192.168.1.5:9876/' → 'http://192.168.1.5:9876'."""
    url = url.strip().rstrip("/")
    if "://" not in url:
        url = "http://" + url
    return url


async def _error_text(resp: aiohttp.ClientResponse) -> str:
    try:
        body = await resp.json(content_type=None)
        if isinstance(body, dict) and body.get("error"):
            return str(body["error"])
    except (ValueError, aiohttp.ClientError):
        pass
    return f"HTTP {resp.status}"
