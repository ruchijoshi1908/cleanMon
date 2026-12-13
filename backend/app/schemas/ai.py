from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import Coordinates, WasteType


class DetectionBox(BaseModel):
    label: WasteType
    confidence: float = Field(..., ge=0.0, le=1.0)
    bbox: list[float] = Field(..., min_length=4, max_length=4)


class AIDetectResponse(BaseModel):
    evidence_id: UUID
    waste_type: WasteType
    confidence: float = Field(..., ge=0.0, le=1.0)
    severity_score: float = Field(..., ge=0.0, le=100.0)
    remote_reporting_only: bool = False
    manual_review_required: bool = False
    detections: list[DetectionBox] = Field(default_factory=list)
    inference_latency_ms: float = Field(..., ge=0.0)
    device: str
    captured_at: datetime


class IntelMetricsResponse(BaseModel):
    device: str
    model_loaded: bool
    avg_inference_latency_ms: float | None = Field(default=None, ge=0.0)
    total_inferences: int = Field(default=0, ge=0)
    coordinates_supported: Coordinates | None = None
