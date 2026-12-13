import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers
from app.routes import (
    ai,
    authority,
    cleanup,
    complaints,
    evidence,
    health,
    hotspots,
    impact,
    intel,
    leaderboard,
    monsters,
    raids,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()

    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        docs_url="/docs",
        openapi_url="/openapi.json",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)

    api_prefix = "/api"
    app.include_router(health.router, prefix=api_prefix)
    app.include_router(ai.router, prefix=api_prefix)
    app.include_router(hotspots.router, prefix=api_prefix)
    app.include_router(monsters.router, prefix=api_prefix)
    app.include_router(evidence.router, prefix=api_prefix)
    app.include_router(authority.router, prefix=api_prefix)
    app.include_router(complaints.router, prefix=api_prefix)
    app.include_router(raids.router, prefix=api_prefix)
    app.include_router(cleanup.router, prefix=api_prefix)
    app.include_router(leaderboard.router, prefix=api_prefix)
    app.include_router(impact.router, prefix=api_prefix)
    app.include_router(intel.router, prefix=api_prefix)

    return app


app = create_app()
