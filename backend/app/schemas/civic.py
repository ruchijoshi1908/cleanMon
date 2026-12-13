from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import ComplaintStatus, Coordinates


class AuthorityLookupResponse(BaseModel):
    ward_id: UUID
    ward_name: str
    department: str
    contact_info: str | None = None
    source: str | None = None
    coordinates: Coordinates


class ComplaintCreateRequest(BaseModel):
    hotspot_id: UUID
    evidence_id: UUID
    description: str = Field(..., min_length=10, max_length=2000)


class ComplaintResponse(BaseModel):
    id: UUID
    hotspot_id: UUID
    ward_id: UUID | None = None
    status: ComplaintStatus
    description: str
    created_at: datetime


class LeaderboardEntry(BaseModel):
    player_id: UUID
    username: str
    xp: int = Field(..., ge=0)
    level: int = Field(..., ge=1)


class ImpactMetricsResponse(BaseModel):
    total_hotspots: int = Field(..., ge=0)
    verified_cleanups: int = Field(..., ge=0)
    territories_restored: int = Field(..., ge=0)
    active_players: int = Field(..., ge=0)
