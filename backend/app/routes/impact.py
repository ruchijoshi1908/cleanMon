from fastapi import APIRouter

from app.services.leaderboard_service import get_impact_metrics as fetch_impact_metrics

router = APIRouter(prefix="/impact", tags=["Impact"])


@router.get("")
async def get_impact_metrics() -> dict:
    """Retrieve real-world cleanup impact metrics."""
    return fetch_impact_metrics()
