"""Intel OpenVINO performance metrics collector."""

import statistics
import threading

import openvino as ov
import psutil

from app.ai.model_loader import get_model_loader
from app.core.config import get_settings


class IntelMetricsCollector:
    """Thread-safe collector for real measured inference and pipeline latencies."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._inference_ms: list[float] = []
        self._preprocess_ms: list[float] = []
        self._postprocess_ms: list[float] = []
        self._e2e_ms: list[float] = []

    def record(
        self,
        preprocess_ms: float,
        inference_ms: float,
        postprocess_ms: float,
        e2e_ms: float,
    ) -> None:
        with self._lock:
            self._preprocess_ms.append(preprocess_ms)
            self._inference_ms.append(inference_ms)
            self._postprocess_ms.append(postprocess_ms)
            self._e2e_ms.append(e2e_ms)

    def snapshot(self) -> dict:
        settings = get_settings()
        loader = get_model_loader()
        with self._lock:
            inf = list(self._inference_ms)
            prep = list(self._preprocess_ms)
            post = list(self._postprocess_ms)
            e2e = list(self._e2e_ms)

        count = len(inf)
        p95 = None
        if count >= 2:
            sorted_inf = sorted(inf)
            idx = min(count - 1, int(0.95 * count))
            p95 = round(sorted_inf[idx], 2)
        elif count == 1:
            p95 = round(inf[0], 2)

        mem_mb = round(psutil.Process().memory_info().rss / (1024 * 1024), 2)

        return {
            "runtime": "OpenVINO",
            "runtime_version": ov.__version__,
            "model_name": "yolov8n-waste-12cls (YOLO11l)",
            "model_size_mb": (
                round(loader.model_size_bytes / (1024 * 1024), 2)
                if loader.model_size_bytes > 0
                else None
            ),
            "model_loaded": loader.is_ready,
            "configured_device": settings.AI_DEVICE,
            "actual_device": loader.actual_device,
            "available_devices": loader.available_devices,
            "total_inferences": count,
            "latest_inference_ms": round(inf[-1], 2) if count else None,
            "avg_inference_latency_ms": round(statistics.mean(inf), 2) if count else None,
            "median_inference_ms": round(statistics.median(inf), 2) if count else None,
            "p95_inference_ms": p95,
            "avg_preprocess_ms": round(statistics.mean(prep), 2) if count else None,
            "avg_postprocess_ms": round(statistics.mean(post), 2) if count else None,
            "avg_e2e_ms": round(statistics.mean(e2e), 2) if count else None,
            "process_memory_mb": mem_mb,
        }


_collector: IntelMetricsCollector | None = None


def get_metrics_collector() -> IntelMetricsCollector:
    global _collector
    if _collector is None:
        _collector = IntelMetricsCollector()
    return _collector
