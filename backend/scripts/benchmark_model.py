"""Benchmark OpenVINO local inference on CPU (30 measured runs after warm-up)."""

import json
import statistics
import time
from pathlib import Path

import numpy as np
import openvino as ov
import psutil

from app.ai.model_loader import OpenVINOModelLoader

WARMUP_RUNS = 5
MEASURED_RUNS = 30


def main() -> None:
    loader = OpenVINOModelLoader()
    if not loader.initialize():
        raise RuntimeError(f"Model failed to initialize: {loader.last_error}")

    in_h, in_w = loader.input_shape
    dummy_input = np.random.rand(1, 3, in_h, in_w).astype(np.float32)

    for _ in range(WARMUP_RUNS):
        loader.infer(dummy_input)

    latencies_ms: list[float] = []
    for _ in range(MEASURED_RUNS):
        t0 = time.perf_counter()
        loader.infer(dummy_input)
        t1 = time.perf_counter()
        latencies_ms.append((t1 - t0) * 1000.0)

    sorted_lat = sorted(latencies_ms)
    p95_idx = min(len(sorted_lat) - 1, int(0.95 * len(sorted_lat)))
    mem_mb = round(psutil.Process().memory_info().rss / (1024 * 1024), 2)

    report = {
        "runtime": "OpenVINO",
        "runtime_version": ov.__version__,
        "model_name": "yolov8n-waste-12cls (YOLO11l)",
        "precision": "FP16",
        "input_shape": [1, 3, in_h, in_w],
        "actual_device": loader.actual_device,
        "available_devices": loader.available_devices,
        "model_size_mb": round(loader.model_size_bytes / (1024 * 1024), 2),
        "warmup_runs": WARMUP_RUNS,
        "measured_runs": MEASURED_RUNS,
        "min_ms": round(min(latencies_ms), 2),
        "max_ms": round(max(latencies_ms), 2),
        "mean_ms": round(statistics.mean(latencies_ms), 2),
        "median_ms": round(statistics.median(latencies_ms), 2),
        "p95_ms": round(sorted_lat[p95_idx], 2),
        "process_memory_mb": mem_mb,
    }

    out_path = Path(__file__).resolve().parent.parent / "models" / "benchmark_report.json"
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
