from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import Coordinates, MonsterSpecies, WasteType


class DetectionBox(BaseModel):
    label: WasteType
    class_name: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    bbox: list[float] = Field(..., min_length=4, max_length=4)


class AIDetectResponse(BaseModel):
    success: bool = True
    evidence_id: UUID
    garbage_detected: bool
    waste_type: WasteType
    confidence: float = Field(..., ge=0.0, le=1.0)
    severity_score: float = Field(..., ge=0.0, le=100.0)
    detection_status: str
    monster_species: MonsterSpecies | None = None
    remote_reporting_only: bool = False
    manual_review_required: bool = False
    coverage_percent: float = Field(default=0.0, ge=0.0, le=100.0)
    detections: list[DetectionBox] = Field(default_factory=list)
    inference_latency_ms: float = Field(..., ge=0.0)
    device: str
    captured_at: datetime


class IntelMetricsResponse(BaseModel):
    runtime: str
    runtime_version: str
    model_name: str
    model_size_mb: float | None = Field(default=None, ge=0.0)
    model_loaded: bool
    configured_device: str
    actual_device: str | None = None
    available_devices: list[str] = Field(default_factory=list)
    total_inferences: int = Field(default=0, ge=0)
    latest_inference_ms: float | None = Field(default=None, ge=0.0)
    avg_inference_latency_ms: float | None = Field(default=None, ge=0.0)
    median_inference_ms: float | None = Field(default=None, ge=0.0)
    p95_inference_ms: float | None = Field(default=None, ge=0.0)
    avg_preprocess_ms: float | None = Field(default=None, ge=0.0)
    avg_postprocess_ms: float | None = Field(default=None, ge=0.0)
    avg_e2e_ms: float | None = Field(default=None, ge=0.0)
    process_memory_mb: float | None = Field(default=None, ge=0.0)
    coordinates_supported: Coordinates | None = None
