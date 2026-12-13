from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/monsters", tags=["Monsters"])


@router.get("")
async def list_monsters() -> None:
    """List active monsters on the map (Phase 3)."""
    raise NotImplementedFeatureError("Monster listing will be implemented in Phase 3.")


@router.post("/{id}/capture")
async def capture_monster(id: str) -> None:
    """Capture a monster with fresh evidence (Phase 3)."""
    raise NotImplementedFeatureError("Monster capture will be implemented in Phase 3.")
