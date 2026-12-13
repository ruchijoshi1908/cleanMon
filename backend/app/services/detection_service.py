"""AI detection orchestration service."""

import time
from datetime import UTC, datetime
from uuid import UUID, uuid4

from app.ai.classifier import (
    determine_overall_waste_type,
    map_label_to_waste_type,
    recommend_monster,
)
from app.ai.confidence import evaluate_detection_status
from app.ai.detector import run_local_detection
from app.schemas.ai import AIDetectResponse, DetectionBox
from app.schemas.common import WasteType
from app.services.evidence_service import store_private_evidence
from app.services.intel_metrics import get_metrics_collector


def process_detection_request(
    raw_bytes: bytes,
    latitude: float,
    longitude: float,
    uploader_id: UUID,
) -> AIDetectResponse:
    """Run local OpenVINO detection, map waste/monster, and persist private evidence."""
    t_start = time.perf_counter()
    pipeline = run_local_detection(raw_bytes)

    mapped_types: list[WasteType] = []
    boxes: list[DetectionBox] = []
    for d in pipeline.detections:
        wt = map_label_to_waste_type(d.class_name)
        mapped_types.append(wt)
        boxes.append(
            DetectionBox(
                label=wt,
                class_name=d.class_name,
                confidence=round(d.confidence, 4),
                bbox=[d.x1, d.y1, d.x2, d.y2],
            )
        )

    max_conf = max((d.confidence for d in pipeline.detections), default=None)
    overall_waste = determine_overall_waste_type(mapped_types)
    has_unknown_only = bool(mapped_types) and all(wt == WasteType.UNKNOWN for wt in mapped_types)
    detection_status, manual_review = evaluate_detection_status(
        max_confidence=max_conf,
        num_detections=len(pipeline.detections),
        has_unknown_only=has_unknown_only,
    )

    severity_score = round(min(100.0, pipeline.coverage_percent * 1.5), 2)
    monster_species, remote_only = recommend_monster(
        waste_type=overall_waste,
        severity_score=severity_score,
        detection_status=detection_status,
    )

    evidence_id = uuid4()
    captured_at = datetime.now(UTC)
    conf_value = round(max_conf, 4) if max_conf is not None else 0.0

    store_private_evidence(
        evidence_id=evidence_id,
        uploader_id=uploader_id,
        clean_jpeg_bytes=pipeline.clean_jpeg_bytes,
        latitude=latitude,
        longitude=longitude,
        waste_type=overall_waste.value,
        confidence=conf_value,
        inference_latency_ms=pipeline.inference_ms,
        captured_at=captured_at,
    )

    e2e_ms = round((time.perf_counter() - t_start) * 1000.0, 2)
    get_metrics_collector().record(
        preprocess_ms=pipeline.preprocess_ms,
        inference_ms=pipeline.inference_ms,
        postprocess_ms=pipeline.postprocess_ms,
        e2e_ms=e2e_ms,
    )

    return AIDetectResponse(
        evidence_id=evidence_id,
        garbage_detected=detection_status == "detected",
        waste_type=overall_waste,
        confidence=conf_value,
        severity_score=severity_score,
        detection_status=detection_status,
        monster_species=monster_species,
        remote_reporting_only=remote_only,
        manual_review_required=manual_review,
        coverage_percent=pipeline.coverage_percent,
        detections=boxes,
        inference_latency_ms=pipeline.inference_ms,
        device=pipeline.device,
        captured_at=captured_at,
    )
