"""Transparent, configurable severity scoring heuristic (Phase 3)."""

from dataclasses import dataclass

WASTE_RISK_SCORES: dict[str, float] = {
    "suspected_hazardous": 95.0,
    "electronic": 80.0,
    "mixed": 75.0,
    "construction": 65.0,
    "plastic": 55.0,
    "organic": 50.0,
    "unknown": 40.0,
}

NEUTRAL_LOCATION_SENSITIVITY = 50.0


@dataclass
class SeverityBreakdown:
    coverage_score: float
    category_risk_score: float
    location_sensitivity_score: float
    location_sensitivity_available: bool
    confirmation_score: float
    duration_score: float
    total_severity: float
    level: str  # low | medium | high | critical


def calculate_severity(
    coverage_percent: float,
    waste_type: str,
    confirmation_count: int = 0,
    unresolved_hours: float = 0.0,
    location_sensitivity_score: float | None = None,
) -> SeverityBreakdown:
    """Calculate 0-100 severity score using weighted heuristic."""
    cov = max(0.0, min(100.0, coverage_percent))
    risk = WASTE_RISK_SCORES.get(waste_type, 40.0)
    loc_avail = location_sensitivity_score is not None
    loc = (
        max(0.0, min(100.0, location_sensitivity_score))
        if location_sensitivity_score is not None
        else NEUTRAL_LOCATION_SENSITIVITY
    )
    conf = min(100.0, confirmation_count * 25.0)
    dur = min(100.0, (max(0.0, unresolved_hours) / 72.0) * 100.0)

    total = round(
        max(0.0, min(100.0, 0.30 * cov + 0.25 * risk + 0.15 * loc + 0.15 * conf + 0.15 * dur)),
        2,
    )

    if total >= 80.0:
        level = "critical"
    elif total >= 60.0:
        level = "high"
    elif total >= 30.0:
        level = "medium"
    else:
        level = "low"

    return SeverityBreakdown(
        coverage_score=round(cov, 2),
        category_risk_score=round(risk, 2),
        location_sensitivity_score=round(loc, 2),
        location_sensitivity_available=loc_avail,
        confirmation_score=round(conf, 2),
        duration_score=round(dur, 2),
        total_severity=total,
        level=level,
    )
