from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import CleanupStatus, Coordinates


class EvidenceVerifyRequest(BaseModel):
    hotspot_id: UUID
    evidence_id: UUID
    coordinates: Coordinates


class CleanupVerifyRequest(BaseModel):
    hotspot_id: UUID
    before_evidence_id: UUID
    after_evidence_id: UUID
    coordinates: Coordinates


class CleanupVerifyResponse(BaseModel):
    verification_id: UUID
    hotspot_id: UUID
    status: CleanupStatus
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    xp_awarded: int = Field(..., ge=0)
    verified_at: datetime
