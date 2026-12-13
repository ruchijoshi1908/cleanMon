"""Visible waste reduction analysis and cleanup confidence heuristic."""

from dataclasses import dataclass


@dataclass
class CleanupConfidenceBreakdown:
    gps_score: float
    scene_score: float
    reduction_score: float
    freshness_score: float
    total_confidence: float
    category: str  # strong_supporting_evidence | uncertain_requires_review | insufficient_evidence


def calculate_visible_reduction(before_coverage: float, after_coverage: float) -> float | None:
    """Calculate ((before - after) / before) * 100, clamped to [-100, 100].

    Returns None when before_coverage <= 0 (unreliable baseline).
    """
    if before_coverage <= 0.0:
        return None
    reduction = ((before_coverage - after_coverage) / before_coverage) * 100.0
    return round(max(-100.0, min(100.0, reduction)), 2)


def evaluate_cleanup_confidence(
    distance_metres: float,
    scene_similarity_score: float,
    visible_reduction_percent: float | None,
    age_seconds: float,
    max_distance_m: float = 30.0,
    max_age_s: float = 900.0,
) -> CleanupConfidenceBreakdown:
    """Evaluate weighted cleanup confidence (GPS 25%, Scene 35%, Reduction 30%, Freshness 10%)."""
    gps_score = max(0.0, min(100.0, (1.0 - (distance_metres / max_distance_m)) * 100.0))
    scene_score = max(0.0, min(100.0, scene_similarity_score))
    red_score = (
        max(0.0, min(100.0, visible_reduction_percent))
        if visible_reduction_percent is not None
        else 50.0
    )
    fresh_score = max(0.0, min(100.0, (1.0 - (age_seconds / max_age_s)) * 100.0))

    total = round(
        0.25 * gps_score + 0.35 * scene_score + 0.30 * red_score + 0.10 * fresh_score,
        2,
    )
    if total >= 80.0:
        cat = "strong_supporting_evidence"
    elif total >= 60.0:
        cat = "uncertain_requires_review"
    else:
        cat = "insufficient_evidence"

    return CleanupConfidenceBreakdown(
        gps_score=round(gps_score, 2),
        scene_score=round(scene_score, 2),
        reduction_score=round(red_score, 2),
        freshness_score=round(fresh_score, 2),
        total_confidence=total,
        category=cat,
    )
