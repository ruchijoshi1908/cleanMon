"""Image decoding, validation, EXIF handling, and OpenVINO letterbox preprocessing."""

import io
from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.exceptions import AppError

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_IMAGE_DIM = 8192


@dataclass
class PreprocessResult:
    tensor: np.ndarray
    orig_width: int
    orig_height: int
    scale: float
    pad_x: int
    pad_y: int
    clean_jpeg_bytes: bytes


def decode_and_validate_image(raw_bytes: bytes) -> Image.Image:
    """Validate raw image bytes, decode via Pillow, and apply EXIF orientation."""
    if not raw_bytes:
        raise AppError(400, "EMPTY_IMAGE", "Uploaded image file is empty.")
    if len(raw_bytes) > MAX_UPLOAD_BYTES:
        raise AppError(413, "IMAGE_TOO_LARGE", "Image exceeds maximum 10 MB upload limit.")

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            if img.format not in ALLOWED_FORMATS:
                raise AppError(
                    400,
                    "UNSUPPORTED_IMAGE_FORMAT",
                    f"Unsupported image format: {img.format}. Allowed: JPEG, PNG, WEBP.",
                )
            img.verify()

        with Image.open(io.BytesIO(raw_bytes)) as img:
            img = ImageOps.exif_transpose(img)
            rgb_img = img.convert("RGB")
    except AppError:
        raise
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise AppError(400, "INVALID_IMAGE", "Uploaded file is not a valid image.") from exc

    w, h = rgb_img.size
    if w <= 0 or h <= 0 or w > MAX_IMAGE_DIM or h > MAX_IMAGE_DIM:
        raise AppError(
            400,
            "INVALID_IMAGE_DIMENSIONS",
            f"Image dimensions {w}x{h} exceed allowed bounds (1..{MAX_IMAGE_DIM}).",
        )
    return rgb_img


def strip_metadata_to_jpeg(rgb_img: Image.Image) -> bytes:
    """Re-encode RGB image as clean JPEG without EXIF/GPS metadata."""
    buf = io.BytesIO()
    rgb_img.save(buf, format="JPEG", quality=90)
    return buf.getvalue()


def preprocess_for_yolo(
    raw_bytes: bytes,
    input_height: int = 640,
    input_width: int = 640,
) -> PreprocessResult:
    """Decode, validate, letterbox-resize, and normalize image to NCHW float32."""
    rgb_img = decode_and_validate_image(raw_bytes)
    clean_jpeg = strip_metadata_to_jpeg(rgb_img)

    rgb_np = np.asarray(rgb_img, dtype=np.uint8)
    orig_h, orig_w = rgb_np.shape[:2]

    scale = min(input_width / orig_w, input_height / orig_h)
    new_w = round(orig_w * scale)
    new_h = round(orig_h * scale)

    resized = cv2.resize(rgb_np, (new_w, new_h), interpolation=cv2.INTER_LINEAR)

    pad_w = input_width - new_w
    pad_h = input_height - new_h
    pad_x = pad_w // 2
    pad_y = pad_h // 2

    canvas = np.full((input_height, input_width, 3), 114, dtype=np.uint8)
    canvas[pad_y : pad_y + new_h, pad_x : pad_x + new_w] = resized

    tensor = canvas.astype(np.float32) / 255.0
    tensor = np.transpose(tensor, (2, 0, 1))  # HWC -> CHW
    tensor = np.expand_dims(tensor, axis=0)  # CHW -> NCHW
    return PreprocessResult(
        tensor=np.ascontiguousarray(tensor),
        orig_width=orig_w,
        orig_height=orig_h,
        scale=scale,
        pad_x=pad_x,
        pad_y=pad_y,
        clean_jpeg_bytes=clean_jpeg,
    )
