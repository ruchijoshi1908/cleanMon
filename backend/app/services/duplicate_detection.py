"""Perceptual image hashing and duplicate hotspot candidate detection."""

import io
from dataclasses import dataclass
from uuid import UUID

import numpy as np
from PIL import Image

from app.services.geo_utils import DUPLICATE_CANDIDATE_RADIUS_M, haversine_distance_m


def compute_dhash(image_bytes: bytes, hash_size: int = 8) -> str:
    """Compute a 64-bit difference hash (dHash) hex string for an image."""
    with Image.open(io.BytesIO(image_bytes)) as img:
        gray = img.convert("L").resize((hash_size + 1, hash_size), Image.Resampling.LANCZOS)
        pixels = np.asarray(gray, dtype=np.int16)
        diff = pixels[:, 1:] > pixels[:, :-1]
        bits = "".join("1" if b else "0" for b in diff.flatten())
        return f"{int(bits, 2):016x}"


def hamming_distance_hex(hash1: str, hash2: str) -> int:
    """Compute Hamming distance between two 16-char hex dHashes."""
    if not hash1 or not hash2 or len(hash1) != len(hash2):
        return 64
    return (int(hash1, 16) ^ int(hash2, 16)).bit_count()


@dataclass
class DuplicateCheckResult:
    status: str  # new_hotspot | probable_duplicate | needs_review
    existing_hotspot_id: UUID | None = None
    existing_monster_id: UUID | None = None
    distance_metres: float | None = None


def evaluate_duplicate_candidates(
    latitude: float,
    longitude: float,
    waste_type: str,
    candidate_hotspots: list[dict],
    radius_m: float = DUPLICATE_CANDIDATE_RADIUS_M,
) -> DuplicateCheckResult:
    """Evaluate nearby unresolved hotspots to prevent duplicate monster spawning."""
    for h in candidate_hotspots:
        if h.get("status") in ("territory_restored", "duplicate", "rejected"):
            continue
        dist = haversine_distance_m(latitude, longitude, h["latitude"], h["longitude"])
        if dist <= radius_m:
            if h.get("waste_type") == waste_type:
                return DuplicateCheckResult(
                    status="probable_duplicate",
                    existing_hotspot_id=UUID(str(h["id"])),
                    existing_monster_id=(
                        UUID(str(h["monster_id"])) if h.get("monster_id") else None
                    ),
                    distance_metres=dist,
                )
            return DuplicateCheckResult(
                status="needs_review",
                existing_hotspot_id=UUID(str(h["id"])),
                distance_metres=dist,
            )
    return DuplicateCheckResult(status="new_hotspot")
