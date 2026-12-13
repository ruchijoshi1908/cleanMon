from app.ai.classifier import (
    determine_overall_waste_type,
    map_label_to_waste_type,
    recommend_monster,
)
from app.ai.confidence import evaluate_detection_status
from app.schemas.common import MonsterSpecies, WasteType


def test_waste_category_mapping():
    assert map_label_to_waste_type("plastic") == WasteType.PLASTIC
    assert map_label_to_waste_type("biological") == WasteType.ORGANIC
    assert map_label_to_waste_type("battery") == WasteType.SUSPECTED_HAZARDOUS
    assert map_label_to_waste_type("unknown_item_xyz") == WasteType.UNKNOWN


def test_mixed_waste_detection():
    overall = determine_overall_waste_type([WasteType.PLASTIC, WasteType.ORGANIC])
    assert overall == WasteType.MIXED


def test_monster_recommendations_and_hazardous_restriction():
    species, remote = recommend_monster(WasteType.PLASTIC, 40.0, "detected")
    assert species == MonsterSpecies.PLASTIGON
    assert remote is False

    species_haz, remote_haz = recommend_monster(WasteType.SUSPECTED_HAZARDOUS, 50.0, "detected")
    assert species_haz == MonsterSpecies.TOXIGON
    assert remote_haz is True

    species_titan, _ = recommend_monster(WasteType.MIXED, 75.0, "detected")
    assert species_titan == MonsterSpecies.TRASH_TITAN


def test_confidence_thresholds():
    assert evaluate_detection_status(None, 0, False) == ("no_detection", False)
    assert evaluate_detection_status(0.30, 1, False) == ("needs_review", True)
    assert evaluate_detection_status(0.85, 1, True) == ("needs_review", True)
    assert evaluate_detection_status(0.85, 1, False) == ("detected", False)
