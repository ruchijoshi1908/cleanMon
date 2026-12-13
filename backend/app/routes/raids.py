from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/raids", tags=["Raids"])


@router.post("/{id}/join")
async def join_raid(id: str) -> None:
    """Join a multiplayer raid boss encounter (Phase 3)."""
    raise NotImplementedFeatureError("Multiplayer raids will be implemented in Phase 3.")
