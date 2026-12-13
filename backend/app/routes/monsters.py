from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Header

from app.schemas.game import CaptureRequest
from app.services.capture_service import capture_monster as execute_capture
from app.services.capture_service import list_active_monsters
from app.services.evidence_service import verify_bearer_token

router = APIRouter(prefix="/monsters", tags=["Monsters"])


@router.get("")
async def list_monsters() -> list[dict]:
    """List active monsters on the map."""
    return list_active_monsters()


@router.post("/{id}/capture")
async def capture_monster(
    id: UUID,
    payload: CaptureRequest,
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Capture a monster with fresh evidence and GPS proximity."""
    player_id = verify_bearer_token(authorization)
    return execute_capture(
        monster_id=id,
        evidence_id=payload.evidence_id,
        latitude=payload.coordinates.latitude,
        longitude=payload.coordinates.longitude,
        player_id=player_id,
    )
