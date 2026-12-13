from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/evidence", tags=["Evidence"])


@router.post("/verify")
async def verify_evidence() -> None:
    """Submit independent confirmation evidence for a hotspot (Phase 3)."""
    raise NotImplementedFeatureError("Evidence verification will be implemented in Phase 3.")
