"""Set up from the UI: the app's address and its read-only token."""

from __future__ import annotations

from collections.abc import Mapping
import logging
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .api import (
    ShuffllmAuthError,
    ShuffllmCertError,
    ShuffllmClient,
    ShuffllmError,
    ShuffllmRateLimited,
    normalize_url,
)
from .const import CONF_TOKEN, CONF_URL, CONF_VERIFY_SSL, DOMAIN

_LOGGER = logging.getLogger(__name__)

TOKEN_SELECTOR = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))


class ShuffllmConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def _check(
        self, url: str, token: str | None, verify_ssl: bool
    ) -> tuple[dict[str, str], dict[str, Any] | None]:
        session = async_get_clientsession(self.hass, verify_ssl=verify_ssl)
        client = ShuffllmClient(session, url, token)
        try:
            return {}, await client.scoreboard()
        except ShuffllmAuthError:
            return {"base": "invalid_auth"}, None
        except ShuffllmRateLimited:
            return {"base": "rate_limited"}, None
        except ShuffllmCertError as err:
            _LOGGER.warning("ShuffLLM at %s: certificate not trusted: %s", url, err)
            return {"base": "cert_untrusted"}, None
        except ShuffllmError as err:
            # The form can only say "couldn't reach"; the log says why.
            _LOGGER.warning("ShuffLLM at %s: couldn't connect: %s", url, err)
            return {"base": "cannot_connect"}, None

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            url = normalize_url(user_input[CONF_URL])
            token = (user_input.get(CONF_TOKEN) or "").strip() or None
            verify_ssl = user_input.get(CONF_VERIFY_SSL, True)
            await self.async_set_unique_id(url)
            self._abort_if_unique_id_configured()
            errors, board = await self._check(url, token, verify_ssl)
            if not errors and board is not None:
                return self.async_create_entry(
                    title="ShuffLLM",
                    data={CONF_URL: url, CONF_TOKEN: token, CONF_VERIFY_SSL: verify_ssl},
                )
        user_input = user_input or {}
        schema = vol.Schema(
            {
                vol.Required(CONF_URL, default=user_input.get(CONF_URL, "http://")): str,
                vol.Optional(CONF_TOKEN): TOKEN_SELECTOR,
                vol.Required(CONF_VERIFY_SSL, default=user_input.get(CONF_VERIFY_SSL, True)): bool,
            }
        )
        return self.async_show_form(
            step_id="user",
            data_schema=schema,
            errors=errors,
            # hassfest doesn't allow URLs in the strings themselves
            description_placeholders={
                "http_example": "http://192.168.1.20:9876",
                "https_example": "https://shuffllm.lan",
            },
        )

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self._get_reauth_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            token = (user_input.get(CONF_TOKEN) or "").strip() or None
            errors, _ = await self._check(
                entry.data[CONF_URL], token, entry.data.get(CONF_VERIFY_SSL, True)
            )
            if not errors:
                return self.async_update_reload_and_abort(entry, data_updates={CONF_TOKEN: token})
        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema({vol.Optional(CONF_TOKEN): TOKEN_SELECTOR}),
            description_placeholders={"url": entry.data[CONF_URL]},
            errors=errors,
        )

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            url = normalize_url(user_input[CONF_URL])
            token = (user_input.get(CONF_TOKEN) or "").strip() or entry.data.get(CONF_TOKEN)
            verify_ssl = user_input.get(CONF_VERIFY_SSL, True)
            errors, _ = await self._check(url, token, verify_ssl)
            if not errors:
                await self.async_set_unique_id(url)
                if url != entry.data[CONF_URL]:
                    self._abort_if_unique_id_configured()
                return self.async_update_reload_and_abort(
                    entry,
                    unique_id=url,
                    data_updates={CONF_URL: url, CONF_TOKEN: token, CONF_VERIFY_SSL: verify_ssl},
                )
        current = user_input or entry.data
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_URL, default=current.get(CONF_URL, entry.data[CONF_URL])): str,
                    vol.Optional(CONF_TOKEN): TOKEN_SELECTOR,
                    vol.Required(
                        CONF_VERIFY_SSL, default=current.get(CONF_VERIFY_SSL, True)
                    ): bool,
                }
            ),
            errors=errors,
        )
