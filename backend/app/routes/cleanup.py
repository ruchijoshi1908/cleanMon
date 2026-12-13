from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Header

from app.schemas.cleanup import CleanupVerifyRequest
from app.services.cleanup_service import (
    confirm_cleanup_verification,
    submit_cleanup_verification,
)
from app.services.evidence_service import verify_bearer_token

router = APIRouter(prefix="/cleanup", tags=["Cleanup"])


@router.post("/verify")
async def verify_cleanup(
    payload: CleanupVerifyRequest,
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Verify before-and-after cleanup evidence."""
    player_id = verify_bearer_token(authorization)
    return submit_cleanup_verification(
        hotspot_id=payload.hotspot_id,
        before_evidence_id=payload.before_evidence_id,
        after_evidence_id=payload.after_evidence_id,
        latitude=payload.coordinates.latitude,
        longitude=payload.coordinates.longitude,
        player_id=player_id,
    )


@router.post("/{verification_id}/confirm")
async def confirm_cleanup(
    verification_id: UUID,
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Independently confirm cleanup verification and restore territory."""
    validator_id = verify_bearer_token(authorization)
    return confirm_cleanup_verification(
        verification_id=verification_id,
        validator_id=validator_id,
    )
