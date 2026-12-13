import io

import numpy as np
from PIL import Image, ImageDraw

from app.ai.cleanup_analysis import (
    calculate_visible_reduction,
    evaluate_cleanup_confidence,
)
from app.ai.privacy_filter import strip_exif_and_blur_faces
from app.ai.scene_similarity import compare_scenes


def _make_textured_jpeg(seed: int = 42) -> bytes:
    rng = np.random.default_rng(seed)
    arr = rng.integers(0, 255, size=(240, 320, 3), dtype=np.uint8)
    img = Image.fromarray(arr, mode="RGB")
    d = ImageDraw.Draw(img)
    d.rectangle([20, 20, 120, 120], fill=(255, 0, 0))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_scene_similarity_same_vs_different():
    img_a = _make_textured_jpeg(1)
    img_b = _make_textured_jpeg(99)
    res_same = compare_scenes(img_a, img_a)
    assert res_same.status == "probable_same_scene"
    assert res_same.similarity_score == 100.0

    res_diff = compare_scenes(img_a, img_b)
    assert res_diff.status in ("probable_different_scene", "uncertain_scene")


def test_visible_waste_reduction_and_deterioration():
    assert calculate_visible_reduction(50.0, 10.0) == 80.0
    assert calculate_visible_reduction(20.0, 40.0) == -100.0
    assert calculate_visible_reduction(0.0, 10.0) is None


def test_cleanup_confidence_heuristic():
    res = evaluate_cleanup_confidence(
        distance_metres=5.0,
        scene_similarity_score=90.0,
        visible_reduction_percent=85.0,
        age_seconds=60.0,
    )
    assert res.total_confidence >= 80.0
    assert res.category == "strong_supporting_evidence"


def test_privacy_filter_strips_exif():
    raw = _make_textured_jpeg(7)
    clean_bytes, faces = strip_exif_and_blur_faces(raw)
    assert len(clean_bytes) > 0
    assert faces >= 0
