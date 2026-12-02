"""Sensors: the top model (which carries the whole scoreboard for the card)
and the deck's counts."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import (
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import ShuffllmConfigEntry, ShuffllmCoordinator

PARALLEL_UPDATES = 0  # all read from the coordinator


def _leader(data: dict[str, Any]) -> dict[str, Any] | None:
    for m in data.get("models") or []:
        if m.get("approved") is True and m.get("place") == 1:
            return m
    return None


@dataclass(frozen=True, kw_only=True)
class DeckSensorDescription(SensorEntityDescription):
    value: Callable[[dict[str, Any]], Any]


COUNTS: tuple[DeckSensorDescription, ...] = (
    DeckSensorDescription(
        key="kept", translation_key="kept", state_class=SensorStateClass.MEASUREMENT,
        value=lambda d: d["stats"]["kept"],
    ),
    DeckSensorDescription(
        key="dropped", translation_key="dropped", state_class=SensorStateClass.MEASUREMENT,
        value=lambda d: d["stats"]["dropped"],
    ),
    DeckSensorDescription(
        key="to_review", translation_key="to_review", state_class=SensorStateClass.MEASUREMENT,
        value=lambda d: d["stats"]["left"],
    ),
    DeckSensorDescription(
        key="total", translation_key="total", state_class=SensorStateClass.MEASUREMENT,
        value=lambda d: d["stats"]["total"],
    ),
)

TOP = DeckSensorDescription(
    key="top_model",
    translation_key="top_model",
    value=lambda d: (_leader(d) or {}).get("name"),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ShuffllmConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    async_add_entities(
        [TopModelSensor(coordinator, TOP)] + [DeckSensor(coordinator, d) for d in COUNTS]
    )


class DeckSensor(CoordinatorEntity[ShuffllmCoordinator], SensorEntity):
    _attr_has_entity_name = True
    entity_description: DeckSensorDescription

    def __init__(self, coordinator: ShuffllmCoordinator, description: DeckSensorDescription) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        entry = coordinator.config_entry
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="ShuffLLM",
            manufacturer="Harbinger Industries",
            model="ShuffLLM",
            sw_version=(coordinator.data or {}).get("version"),
            configuration_url=coordinator.client.url,
            entry_type=DeviceEntryType.SERVICE,
        )

    @property
    def native_value(self) -> Any:
        return self.entity_description.value(self.coordinator.data)


class TopModelSensor(DeckSensor):
    """The best kept model. Its attributes hold the whole scoreboard, which
    the dashboard card draws from; the recorder skips that part."""

    _unrecorded_attributes = frozenset({"models", "revision", "history", "grading"})

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data
        top = _leader(d) or {}
        return {
            "score": top.get("score"),
            "rating": top.get("rating"),
            "provider": top.get("provider"),
            "quant": top.get("quant"),
            "kept": d["stats"]["kept"],
            "dropped": d["stats"]["dropped"],
            "to_review": d["stats"]["left"],
            "app_url": self.coordinator.client.url,
            "revision": d.get("revision"),
            "models": d.get("models") or [],
            # The Stats view's battle-record summary (app 1.0+; empty from older apps)
            "history": d.get("history") or {},
            # The deck's grading (app 0.9+): stars, tiers or both, and the Tiers rows' colours
            "grading": d.get("grading") or {},
        }
