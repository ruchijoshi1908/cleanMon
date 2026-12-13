from typing import Annotated

from fastapi import APIRouter, Query

from app.services.leaderboard_service import get_leaderboard as fetch_leaderboard

router = APIRouter(prefix="/leaderboard", tags=["Leaderboard"])


@router.get("")
async def get_leaderboard(
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
) -> list[dict]:
    """Retrieve player XP leaderboard."""
    return fetch_leaderboard(limit=limit)
