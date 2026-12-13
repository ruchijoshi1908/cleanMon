"""Provisional confidence thresholds and uncertainty evaluation."""

HIGH_CONFIDENCE_THRESHOLD = 0.75
MEDIUM_CONFIDENCE_THRESHOLD = 0.45


def evaluate_detection_status(
    max_confidence: float | None,
    num_detections: int,
    has_unknown_only: bool,
) -> tuple[str, bool]:
    """Return (detection_status, manual_review_required).

    Outcomes: 'detected', 'no_detection', 'needs_review'.
    """
    if num_detections == 0 or max_confidence is None:
        return "no_detection", False
    if has_unknown_only or max_confidence < MEDIUM_CONFIDENCE_THRESHOLD:
        return "needs_review", True
    return "detected", False
