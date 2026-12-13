import io

import numpy as np
import pytest
from PIL import Image

from app.ai.model_loader import OpenVINOModelLoader
from app.ai.postprocessing import postprocess_yolo_output
from app.ai.preprocessing import MAX_UPLOAD_BYTES, preprocess_for_yolo
from app.core.exceptions import AppError


def _make_test_jpeg(width: int = 320, height: int = 240) -> bytes:
    img = Image.new("RGB", (width, height), color=(34, 139, 34))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_valid_image_preprocessing():
    raw = _make_test_jpeg(320, 240)
    res = preprocess_for_yolo(raw, input_height=640, input_width=640)
    assert res.tensor.shape == (1, 3, 640, 640)
    assert res.tensor.dtype == np.float32
    assert res.orig_width == 320
    assert res.orig_height == 240
    assert len(res.clean_jpeg_bytes) > 0


def test_empty_and_invalid_image_rejected():
    with pytest.raises(AppError) as exc_empty:
        preprocess_for_yolo(b"")
    assert exc_empty.value.code == "EMPTY_IMAGE"

    with pytest.raises(AppError) as exc_invalid:
        preprocess_for_yolo(b"not-an-image")
    assert exc_invalid.value.code == "INVALID_IMAGE"


def test_oversized_image_rejected():
    oversized = b"x" * (MAX_UPLOAD_BYTES + 1)
    with pytest.raises(AppError) as exc:
        preprocess_for_yolo(oversized)
    assert exc.value.code == "IMAGE_TOO_LARGE"


def test_postprocessing_coordinate_mapping_and_clamping():
    # Simulate (1, 16, 20) output: anchor 0 at center (320, 320), size (100, 100), class 8 (plastic)
    out = np.zeros((1, 16, 20), dtype=np.float32)
    out[0, 0, 0] = 320.0
    out[0, 1, 0] = 320.0
    out[0, 2, 0] = 100.0
    out[0, 3, 0] = 100.0
    out[0, 4 + 8, 0] = 0.90

    dets = postprocess_yolo_output(
        output_tensor=out,
        labels={8: "plastic"},
        orig_width=640,
        orig_height=640,
        scale=1.0,
        pad_x=0,
        pad_y=0,
    )
    assert len(dets) == 1
    assert dets[0].class_name == "plastic"
    assert dets[0].x1 == 270.0
    assert dets[0].y1 == 270.0
    assert dets[0].x2 == 370.0
    assert dets[0].y2 == 370.0


def test_real_openvino_model_integration():
    loader = OpenVINOModelLoader()
    if not loader.initialize():
        pytest.skip("OpenVINO model not present in environment")
    raw = _make_test_jpeg(640, 480)
    prep = preprocess_for_yolo(raw, *loader.input_shape)
    out = loader.infer(prep.tensor)
    assert out.ndim == 3
    assert out.shape[0] == 1
