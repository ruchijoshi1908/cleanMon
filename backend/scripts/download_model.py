"""Download the verified waste-trained YOLOv8n checkpoint from Hugging Face."""

from pathlib import Path

from huggingface_hub import hf_hub_download

REPO_ID = "kendrickfff/waste-classification-yolov8-ken"
FILENAME = "yolov8n-waste-12cls-best.pt"
TARGET_DIR = Path(__file__).resolve().parent.parent / "models" / "source"


def main() -> Path:
    TARGET_DIR.mkdir(parents=True, exist_ok=True)
    downloaded_path = hf_hub_download(
        repo_id=REPO_ID,
        filename=FILENAME,
        local_dir=str(TARGET_DIR),
    )
    print(f"Downloaded checkpoint to: {downloaded_path}")
    return Path(downloaded_path)


if __name__ == "__main__":
    main()
