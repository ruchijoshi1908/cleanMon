# CleanMon GO — Intel OpenVINO AI Benchmarks (Phase 2)

Measured on **Intel(R) Core(TM) Ultra 7 155H** (Windows 11, Python 3.13.5, OpenVINO `2026.5.1`).

- **Model**: `yolov8n-waste-12cls (YOLO11l)` (FP16 OpenVINO IR, `49.06 MB`)
- **Input Dimensions**: `1 x 3 x 640 x 640`
- **Available Devices**: `CPU`, `GPU`, `NPU`
- **Execution Device**: `CPU`
- **Warm-up Runs**: `5`
- **Measured Runs**: `30`

| Metric | Value |
| :--- | :--- |
| Min Latency | `172.68 ms` |
| Max Latency | `201.62 ms` |
| Mean Latency | `178.16 ms` |
| Median Latency | `176.55 ms` |
| P95 Latency | `193.97 ms` |
| Process Memory (RSS) | `389.08 MB` |

Reproduce with:
```powershell
cd backend
$env:PYTHONPATH="."
.\.venv\Scripts\python.exe scripts\benchmark_model.py
```
