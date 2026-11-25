"""Test setup: load the integration from this repo's custom_components/."""

from pathlib import Path

import custom_components  # the test harness's own package, imported before us
import pytest

# Make Home Assistant's loader find ours too, whichever test runs first.
_OURS = str(Path(__file__).resolve().parent.parent / "custom_components")
if _OURS not in custom_components.__path__:
    custom_components.__path__.insert(0, _OURS)


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield
