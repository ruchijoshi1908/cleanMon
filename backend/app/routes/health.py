from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.core.database import SupabaseManager, get_db_manager
from app.schemas.common import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
async def health_check(
    settings: Annotated[Settings, Depends(get_settings)],
    db_manager: Annotated[SupabaseManager, Depends(get_db_manager)],
) -> HealthResponse:
    """Return service health and actual AI/database readiness."""
    db_ready = db_manager.check_connectivity()
    ai_ready = bool(settings.AI_ENABLED and settings.AI_MODEL_PATH.strip())
    return HealthResponse(
        status="ok",
        service="cleanmon-go-api",
        version=settings.APP_VERSION,
        environment=settings.APP_ENV,
        ai_ready=ai_ready,
        database_ready=db_ready,
    )
