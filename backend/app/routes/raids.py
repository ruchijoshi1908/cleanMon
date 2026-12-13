from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Header

from app.services.evidence_service import verify_bearer_token
from app.services.raid_service import join_raid as execute_join_raid

router = APIRouter(prefix="/raids", tags=["Raids"])


@router.post("/{id}/join")
async def join_raid(
    id: UUID,
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Join a multiplayer raid boss encounter."""
    player_id = verify_bearer_token(authorization)
    return execute_join_raid(raid_id=id, player_id=player_id)
