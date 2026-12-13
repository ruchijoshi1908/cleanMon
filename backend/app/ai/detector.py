"""End-to-end local OpenVINO waste detection pipeline."""

import time
from dataclasses import dataclass

from app.ai.model_loader import OpenVINOModelLoader, get_model_loader
from app.ai.postprocessing import (
    RawDetection,
    estimate_bbox_coverage_percent,
    postprocess_yolo_output,
)
from app.ai.preprocessing import preprocess_for_yolo
from app.core.exceptions import AppError


@dataclass
class DetectionPipelineResult:
    detections: list[RawDetection]
    coverage_percent: float
    clean_jpeg_bytes: bytes
    preprocess_ms: float
    inference_ms: float
    postprocess_ms: float
    device: str


def run_local_detection(
    raw_bytes: bytes,
    loader: OpenVINOModelLoader | None = None,
) -> DetectionPipelineResult:
    """Run preprocessing, OpenVINO inference, and postprocessing locally."""
    model_loader = loader or get_model_loader()
    if not model_loader.initialize():
        raise AppError(
            503,
            "AI_NOT_READY",
            model_loader.last_error or "AI model is not ready.",
        )

    t0 = time.perf_counter()
    in_h, in_w = model_loader.input_shape
    prep = preprocess_for_yolo(raw_bytes, input_height=in_h, input_width=in_w)
    t1 = time.perf_counter()

    output_tensor = model_loader.infer(prep.tensor)
    t2 = time.perf_counter()

    detections = postprocess_yolo_output(
        output_tensor=output_tensor,
        labels=model_loader.labels,
        orig_width=prep.orig_width,
        orig_height=prep.orig_height,
        scale=prep.scale,
        pad_x=prep.pad_x,
        pad_y=prep.pad_y,
    )
    coverage = estimate_bbox_coverage_percent(
        detections=detections,
        orig_width=prep.orig_width,
        orig_height=prep.orig_height,
    )
    t3 = time.perf_counter()

    return DetectionPipelineResult(
        detections=detections,
        coverage_percent=coverage,
        clean_jpeg_bytes=prep.clean_jpeg_bytes,
        preprocess_ms=round((t1 - t0) * 1000.0, 2),
        inference_ms=round((t2 - t1) * 1000.0, 2),
        postprocess_ms=round((t3 - t2) * 1000.0, 2),
        device=model_loader.actual_device or "CPU",
    )
