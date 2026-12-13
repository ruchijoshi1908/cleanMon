from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/intel", tags=["Intel"])


@router.get("/metrics")
async def get_intel_metrics() -> None:
    """Retrieve Intel OpenVINO inference metrics (Phase 2)."""
    raise NotImplementedFeatureError("Intel OpenVINO metrics will be implemented in Phase 2.")
