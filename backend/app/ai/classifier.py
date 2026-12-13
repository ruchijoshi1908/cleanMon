"""Waste category mapping and monster recommendation engine."""

from app.schemas.common import MonsterSpecies, WasteType

# Explicit mapping from waste-trained model class names to CleanMon GO WasteType.
# Unsupported or ambiguous classes map to WasteType.UNKNOWN (sent for manual review).
LABEL_TO_WASTE_TYPE: dict[str, WasteType] = {
    "plastic": WasteType.PLASTIC,
    "plastic_bottle": WasteType.PLASTIC,
    "bottle": WasteType.PLASTIC,
    "plastic_bag": WasteType.PLASTIC,
    "organic": WasteType.ORGANIC,
    "biological": WasteType.ORGANIC,
    "food": WasteType.ORGANIC,
    "electronic": WasteType.ELECTRONIC,
    "e-waste": WasteType.ELECTRONIC,
    "battery": WasteType.SUSPECTED_HAZARDOUS,
    "construction": WasteType.CONSTRUCTION,
    "rubble": WasteType.CONSTRUCTION,
    "glass": WasteType.CONSTRUCTION,
    "brown-glass": WasteType.CONSTRUCTION,
    "green-glass": WasteType.CONSTRUCTION,
    "white-glass": WasteType.CONSTRUCTION,
    "metal": WasteType.MIXED,
    "paper": WasteType.ORGANIC,
    "cardboard": WasteType.ORGANIC,
    "clothes": WasteType.MIXED,
    "shoes": WasteType.MIXED,
    "trash": WasteType.MIXED,
}

WASTE_TO_MONSTER: dict[WasteType, MonsterSpecies] = {
    WasteType.PLASTIC: MonsterSpecies.PLASTIGON,
    WasteType.ORGANIC: MonsterSpecies.ROTZILLA,
    WasteType.ELECTRONIC: MonsterSpecies.ELECTROX,
    WasteType.CONSTRUCTION: MonsterSpecies.RUBBLEHORN,
    WasteType.SUSPECTED_HAZARDOUS: MonsterSpecies.TOXIGON,
    WasteType.MIXED: MonsterSpecies.TRASH_TITAN,
}


def map_label_to_waste_type(class_name: str) -> WasteType:
    """Map a model class label to a CleanMon GO WasteType."""
    normalized = class_name.strip().lower().replace(" ", "_")
    return LABEL_TO_WASTE_TYPE.get(normalized, WasteType.UNKNOWN)


def determine_overall_waste_type(detected_types: list[WasteType]) -> WasteType:
    """Determine overall waste type from detected classes."""
    valid = [wt for wt in detected_types if wt != WasteType.UNKNOWN]
    if not valid:
        return WasteType.UNKNOWN
    if WasteType.SUSPECTED_HAZARDOUS in valid:
        return WasteType.SUSPECTED_HAZARDOUS
    unique = set(valid)
    if len(unique) > 1:
        return WasteType.MIXED
    return valid[0]


def recommend_monster(
    waste_type: WasteType,
    severity_score: float,
    detection_status: str,
) -> tuple[MonsterSpecies | None, bool]:
    """Return (recommended_monster_species, remote_report_only)."""
    if detection_status != "detected" or waste_type == WasteType.UNKNOWN:
        return None, False
    if waste_type == WasteType.SUSPECTED_HAZARDOUS:
        return MonsterSpecies.TOXIGON, True
    if waste_type == WasteType.MIXED:
        # Trash Titan is recommended only for sufficiently severe mixed waste
        if severity_score >= 60.0:
            return MonsterSpecies.TRASH_TITAN, False
        return MonsterSpecies.PLASTIGON, False
    return WASTE_TO_MONSTER.get(waste_type), False
