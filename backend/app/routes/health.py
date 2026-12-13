from typing import Annotated

from fastapi import APIRouter, Depends

from app.ai.model_loader import OpenVINOModelLoader, get_model_loader
from app.core.config import Settings, get_settings
from app.core.database import SupabaseManager, get_db_manager
from app.schemas.common import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
async def health_check(
    settings: Annotated[Settings, Depends(get_settings)],
    db_manager: Annotated[SupabaseManager, Depends(get_db_manager)],
    model_loader: Annotated[OpenVINOModelLoader, Depends(get_model_loader)],
) -> HealthResponse:
    """Return service health and actual AI/database readiness."""
    db_ready = db_manager.check_connectivity()
    ai_ready = model_loader.initialize() if settings.AI_ENABLED else False
    return HealthResponse(
        status="ok",
        service="cleanmon-go-api",
        version=settings.APP_VERSION,
        environment=settings.APP_ENV,
        ai_ready=ai_ready,
        database_ready=db_ready,
    )
