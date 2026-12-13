from typing import Annotated

from fastapi import APIRouter, Header

from app.schemas.cleanup import EvidenceVerifyRequest
from app.services.evidence_service import verify_bearer_token
from app.services.hotspot_service import verify_independent_evidence

router = APIRouter(prefix="/evidence", tags=["Evidence"])


@router.post("/verify")
async def verify_evidence(
    payload: EvidenceVerifyRequest,
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Submit independent confirmation evidence for a hotspot."""
    player_id = verify_bearer_token(authorization)
    return verify_independent_evidence(
        hotspot_id=payload.hotspot_id,
        evidence_id=payload.evidence_id,
        player_id=player_id,
    )
