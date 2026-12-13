"""Lightweight before-and-after scene similarity using OpenCV ORB + RANSAC."""

from dataclasses import dataclass

import cv2
import numpy as np


@dataclass
class SceneSimilarityResult:
    keypoints_before: int
    keypoints_after: int
    valid_matches: int
    inlier_matches: int
    similarity_score: float  # 0..100
    status: str  # probable_same_scene | uncertain_scene | probable_different_scene
    reason: str | None = None


def compare_scenes(before_bytes: bytes, after_bytes: bytes) -> SceneSimilarityResult:
    """Compare two images using ORB keypoints, BFMatcher ratio test, and RANSAC."""
    arr1 = np.frombuffer(before_bytes, dtype=np.uint8)
    arr2 = np.frombuffer(after_bytes, dtype=np.uint8)
    img1 = cv2.imdecode(arr1, cv2.IMREAD_GRAYSCALE)
    img2 = cv2.imdecode(arr2, cv2.IMREAD_GRAYSCALE)

    if img1 is None or img2 is None:
        return SceneSimilarityResult(
            keypoints_before=0,
            keypoints_after=0,
            valid_matches=0,
            inlier_matches=0,
            similarity_score=0.0,
            status="uncertain_scene",
            reason="Failed to decode one or both images.",
        )

    orb = cv2.ORB_create(nfeatures=500)
    kp1, des1 = orb.detectAndCompute(img1, None)
    kp2, des2 = orb.detectAndCompute(img2, None)

    if des1 is None or des2 is None or len(kp1) < 8 or len(kp2) < 8:
        return SceneSimilarityResult(
            keypoints_before=len(kp1) if kp1 else 0,
            keypoints_after=len(kp2) if kp2 else 0,
            valid_matches=0,
            inlier_matches=0,
            similarity_score=0.0,
            status="uncertain_scene",
            reason="Insufficient visual keypoints (low texture or blurred image).",
        )

    bf = cv2.BFMatcher(cv2.NORM_HAMMING)
    raw_matches = bf.knnMatch(des1, des2, k=2)
    good = [m for pair in raw_matches if len(pair) == 2 for m, n in [pair] if m.distance < 0.75 * n.distance]

    inliers = 0
    if len(good) >= 4:
        src_pts = np.float32([kp1[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
        dst_pts = np.float32([kp2[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
        _, mask = cv2.findHomography(src_pts, dst_pts, cv2.RANSAC, 5.0)
        if mask is not None:
            inliers = int(np.sum(mask))

    score = round(min(100.0, (inliers / 25.0) * 100.0), 2)
    if inliers >= 12:
        status = "probable_same_scene"
        reason = None
    elif inliers >= 5:
        status = "uncertain_scene"
        reason = "Moderate geometric match; requires review."
    else:
        status = "probable_different_scene"
        reason = "Too few geometrically consistent background matches."

    return SceneSimilarityResult(
        keypoints_before=len(kp1),
        keypoints_after=len(kp2),
        valid_matches=len(good),
        inlier_matches=inliers,
        similarity_score=score,
        status=status,
        reason=reason,
    )
