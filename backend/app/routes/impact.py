from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/impact", tags=["Impact"])


@router.get("")
async def get_impact_metrics() -> None:
    """Retrieve real-world cleanup impact metrics (Phase 4)."""
    raise NotImplementedFeatureError("Impact metrics will be implemented in Phase 4.")
