from fastapi import APIRouter

from app.schemas.ai import IntelMetricsResponse
from app.services.intel_metrics import get_metrics_collector

router = APIRouter(prefix="/intel", tags=["Intel"])


@router.get("/metrics", response_model=IntelMetricsResponse)
async def get_intel_metrics() -> IntelMetricsResponse:
    """Retrieve actual measured Intel OpenVINO inference metrics."""
    snapshot = get_metrics_collector().snapshot()
    return IntelMetricsResponse(**snapshot)
