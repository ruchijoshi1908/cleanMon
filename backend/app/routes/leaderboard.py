from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/leaderboard", tags=["Leaderboard"])


@router.get("")
async def get_leaderboard() -> None:
    """Retrieve player XP leaderboard (Phase 3)."""
    raise NotImplementedFeatureError("Leaderboard will be implemented in Phase 3.")
