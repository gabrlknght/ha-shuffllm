"""Home Assistant serves the integration's own icon from brand/ (2026.3+)."""

from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

BRAND = Path(__file__).parent.parent / "custom_components" / "llm_deckbuilder" / "brand"


async def test_brand_icon_is_served(hass: HomeAssistant, hass_client) -> None:
    assert await async_setup_component(hass, "brands", {})
    await hass.async_block_till_done()
    client = await hass_client()
    icon = (BRAND / "icon.png").read_bytes()
    for image, want in (
        ("icon.png", icon),
        ("icon@2x.png", (BRAND / "icon@2x.png").read_bytes()),
        ("dark_icon.png", icon),  # no dark variant: falls back to the icon
        ("logo.png", icon),  # no logo: the icon stands in
    ):
        resp = await client.get(f"/api/brands/integration/llm_deckbuilder/{image}?placeholder=no")
        assert resp.status == 200, image
        assert await resp.read() == want, image
