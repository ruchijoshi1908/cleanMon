from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Header

from app.schemas.civic import ComplaintCreateRequest
from app.services.complaint_service import generate_complaint_draft, get_complaint_by_id
from app.services.evidence_service import verify_bearer_token

router = APIRouter(prefix="/complaints", tags=["Complaints"])


@router.post("", status_code=201)
async def create_complaint(
    payload: ComplaintCreateRequest,
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Generate a civic complaint draft."""
    player_id = verify_bearer_token(authorization)
    return generate_complaint_draft(
        hotspot_id=payload.hotspot_id,
        evidence_id=payload.evidence_id,
        description=payload.description,
        player_id=player_id,
    )


@router.get("/{id}")
async def get_complaint(
    id: UUID,
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Retrieve a civic complaint by ID."""
    verify_bearer_token(authorization)
    return get_complaint_by_id(complaint_id=id)
