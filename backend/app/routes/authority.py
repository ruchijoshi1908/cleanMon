from typing import Annotated

from fastapi import APIRouter, Query

from app.services.authority_service import lookup_authority_by_coordinates

router = APIRouter(prefix="/authority", tags=["Authority"])


@router.get("/lookup")
async def lookup_authority(
    latitude: Annotated[float, Query(..., ge=-90.0, le=90.0)],
    longitude: Annotated[float, Query(..., ge=-180.0, le=180.0)],
) -> dict:
    """Identify municipal ward and sanitation authority from GPS."""
    return lookup_authority_by_coordinates(latitude=latitude, longitude=longitude)
