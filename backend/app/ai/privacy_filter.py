"""Lightweight local privacy filtering (EXIF stripping + Haar face blur)."""

import io

import cv2
import numpy as np
from PIL import Image, ImageOps


def strip_exif_and_blur_faces(raw_bytes: bytes) -> tuple[bytes, int]:
    """Strip EXIF metadata and blur detected frontal faces using OpenCV Haar cascade.

    Returns (clean_jpeg_bytes, faces_blurred_count).
    """
    with Image.open(io.BytesIO(raw_bytes)) as img:
        rgb = ImageOps.exif_transpose(img).convert("RGB")
        np_img = np.asarray(rgb, dtype=np.uint8).copy()

    blurred_count = 0
    if hasattr(cv2, "CascadeClassifier") and hasattr(cv2, "data"):
        gray = cv2.cvtColor(np_img, cv2.COLOR_RGB2GRAY)
        cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        face_cascade = cv2.CascadeClassifier(cascade_path)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(24, 24))
        for x, y, w, h in faces:
            roi = np_img[y : y + h, x : x + w]
            np_img[y : y + h, x : x + w] = cv2.GaussianBlur(roi, (51, 51), 30)
            blurred_count += 1

    out_img = Image.fromarray(np_img)
    buf = io.BytesIO()
    out_img.save(buf, format="JPEG", quality=90)
    return buf.getvalue(), blurred_count
