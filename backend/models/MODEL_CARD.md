# Model Card — CleanMon GO Waste Detector (Phase 2)

- **Selected Checkpoint**: `kendrickfff/waste-classification-yolov8-ken` (`yolov8n-waste-12cls-best.pt`)
- **Verified Source URL**: https://huggingface.co/kendrickfff/waste-classification-yolov8-ken
- **License**: `cc-by-4.0` (verified via Hugging Face model card metadata)
- **Training Dataset**: Not explicitly specified in the Hugging Face model card metadata
- **Architecture**: Hugging Face card lists `base_model: Ultralytics/YOLOv8`; Ultralytics `8.4.236` reports `YOLO11l summary (fused): 190 layers, 25,288,564 parameters, 86.9 GFLOPs`
- **Input Shape**: `(1, 3, 640, 640)` NCHW float32 (normalized `0..1`)
- **Output Shape**: `(1, 16, 8400)` (4 box coordinates + 12 class scores)
- **Supported Classes (12)**:
  `battery`, `biological`, `brown-glass`, `cardboard`, `clothes`, `green-glass`, `metal`, `paper`, `plastic`, `shoes`, `trash`, `white-glass`
- **Model Sizes**:
  - Source PyTorch (`.pt`): `48.84 MB`
  - OpenVINO IR (FP16): `model.xml` (`800.2 KB`) + `model.bin` (`48.28 MB`)
- **OpenVINO BIN SHA256**: `f4169db53ffc22f47f7af0cb26d1d94146fb2b574411cdf74000341360902b1f`
- **Reproducible Download & Conversion**:
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe scripts\download_model.py
  .\.venv\Scripts\python.exe scripts\convert_model.py
  ```
- **Known Limitations**:
  - Trained on 12 general waste categories; does not cover all Indian roadside waste subcategories (e.g. specific e-waste or construction debris).
  - `battery` maps to `suspected_hazardous` (`Toxigon`, remote-report-only).
  - Bounding-box coverage is an approximation of visible waste coverage, not exact segmentation or physical waste volume.
