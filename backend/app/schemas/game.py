from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import (
    Coordinates,
    EvolutionStage,
    HotspotStatus,
    MonsterSpecies,
    WasteType,
)


class HotspotCreateRequest(BaseModel):
    evidence_id: UUID
    coordinates: Coordinates
    notes: str | None = Field(default=None, max_length=500)


class HotspotResponse(BaseModel):
    id: UUID
    coordinates: Coordinates
    waste_type: WasteType
    severity: float = Field(..., ge=0.0, le=100.0)
    status: HotspotStatus
    distance_metres: float | None = Field(default=None, ge=0.0)
    created_at: datetime


class MonsterResponse(BaseModel):
    id: UUID
    hotspot_id: UUID
    species: MonsterSpecies
    evolution_stage: EvolutionStage
    rarity: str
    coordinates: Coordinates
    hp: int = Field(..., ge=0)
    spawned_at: datetime


class CaptureRequest(BaseModel):
    evidence_id: UUID
    coordinates: Coordinates


class CaptureResponse(BaseModel):
    capture_id: UUID
    monster_id: UUID
    player_id: UUID
    xp_awarded: int = Field(..., ge=0)
    captured_at: datetime


class RaidJoinResponse(BaseModel):
    raid_id: UUID
    player_id: UUID
    status: str
    joined_at: datetime
