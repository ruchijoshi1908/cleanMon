from datetime import UTC, datetime
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, Field


class WasteType(str, Enum):
    PLASTIC = "plastic"
    ORGANIC = "organic"
    ELECTRONIC = "electronic"
    CONSTRUCTION = "construction"
    SUSPECTED_HAZARDOUS = "suspected_hazardous"
    MIXED = "mixed"
    UNKNOWN = "unknown"


class MonsterSpecies(str, Enum):
    PLASTIGON = "Plastigon"
    ROTZILLA = "Rotzilla"
    ELECTROX = "Electrox"
    RUBBLEHORN = "Rubblehorn"
    TOXIGON = "Toxigon"
    TRASH_TITAN = "Trash Titan"


class EvolutionStage(str, Enum):
    SPAWNLING = "spawnling"
    MUTANT = "mutant"
    TITAN = "titan"


class HotspotStatus(str, Enum):
    DISCOVERED = "discovered"
    PENDING_REVIEW = "pending_review"
    AI_VERIFIED = "ai_verified"
    MONSTER_SPAWNED = "monster_spawned"
    COMMUNITY_CONFIRMED = "community_confirmed"
    COMPLAINT_GENERATED = "complaint_generated"
    CLEANUP_REPORTED = "cleanup_reported"
    CLEANUP_VERIFIED = "cleanup_verified"
    TERRITORY_RESTORED = "territory_restored"
    DUPLICATE = "duplicate"
    REJECTED = "rejected"
    ESCALATED = "escalated"
    REOPENED = "reopened"


class CleanupStatus(str, Enum):
    VERIFIED = "verified"
    NOT_CLEANED = "not_cleaned"
    NEEDS_REVIEW = "needs_review"


class ComplaintStatus(str, Enum):
    DRAFT = "draft"
    SUBMITTED = "submitted"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"


class Coordinates(BaseModel):
    """WGS84 geographic coordinates."""

    latitude: float = Field(..., ge=-90.0, le=90.0, description="Latitude in degrees")
    longitude: float = Field(..., ge=-180.0, le=180.0, description="Longitude in degrees")


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    success: bool = False
    error: ErrorDetail


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    environment: str
    ai_ready: bool
    database_ready: bool


class TimestampedModel(BaseModel):
    id: UUID
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
    updated_at: datetime | None = None
