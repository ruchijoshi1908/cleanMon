from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/detect")
async def detect_garbage() -> None:
    """Detect and classify garbage from uploaded image (Phase 2)."""
    raise NotImplementedFeatureError("AI garbage detection will be implemented in Phase 2.")
