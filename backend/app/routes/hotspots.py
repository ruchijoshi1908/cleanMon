from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/hotspots", tags=["Hotspots"])


@router.post("")
async def create_hotspot() -> None:
    """Create a garbage hotspot from verified evidence (Phase 3)."""
    raise NotImplementedFeatureError("Hotspot creation will be implemented in Phase 3.")


@router.get("/nearby")
async def get_nearby_hotspots() -> None:
    """List nearby garbage hotspots (Phase 3)."""
    raise NotImplementedFeatureError("Nearby hotspot lookup will be implemented in Phase 3.")
