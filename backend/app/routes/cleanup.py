from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/cleanup", tags=["Cleanup"])


@router.post("/verify")
async def verify_cleanup() -> None:
    """Verify before-and-after cleanup evidence (Phase 4)."""
    raise NotImplementedFeatureError("Cleanup verification will be implemented in Phase 4.")
