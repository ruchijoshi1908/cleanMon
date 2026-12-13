"""Convert the downloaded YOLOv8n waste checkpoint to OpenVINO IR (FP16)."""

import hashlib
import json
from pathlib import Path

from ultralytics import YOLO

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"
SOURCE_PT = MODELS_DIR / "source" / "yolov8n-waste-12cls-best.pt"
OPENVINO_DIR = MODELS_DIR / "openvino"
LABELS_PATH = MODELS_DIR / "labels.json"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> None:
    if not SOURCE_PT.exists():
        raise FileNotFoundError(
            f"Source checkpoint not found at {SOURCE_PT}. Run scripts/download_model.py first."
        )

    model = YOLO(str(SOURCE_PT))
    OPENVINO_DIR.mkdir(parents=True, exist_ok=True)

    exported_dir = Path(model.export(format="openvino", half=True, imgsz=640))
    xml_files = list(exported_dir.glob("*.xml"))
    bin_files = list(exported_dir.glob("*.bin"))
    if not xml_files or not bin_files:
        raise RuntimeError(f"OpenVINO export did not produce .xml/.bin in {exported_dir}")

    target_xml = OPENVINO_DIR / "model.xml"
    target_bin = OPENVINO_DIR / "model.bin"
    target_xml.write_bytes(xml_files[0].read_bytes())
    target_bin.write_bytes(bin_files[0].read_bytes())

    labels = {str(k): str(v) for k, v in model.names.items()}
    LABELS_PATH.write_text(json.dumps(labels, indent=2), encoding="utf-8")

    print(f"Source PT size: {SOURCE_PT.stat().st_size / (1024 * 1024):.2f} MB")
    print(f"OpenVINO XML: {target_xml} ({target_xml.stat().st_size / 1024:.1f} KB)")
    print(f"OpenVINO BIN: {target_bin} ({target_bin.stat().st_size / (1024 * 1024):.2f} MB)")
    print(f"OpenVINO BIN SHA256: {sha256_file(target_bin)}")
    print(f"Labels ({len(labels)}): {labels}")


if __name__ == "__main__":
    main()
