from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/authority", tags=["Authority"])


@router.get("/lookup")
async def lookup_authority() -> None:
    """Identify municipal ward and sanitation authority from GPS (Phase 4)."""
    raise NotImplementedFeatureError("Authority lookup will be implemented in Phase 4.")
