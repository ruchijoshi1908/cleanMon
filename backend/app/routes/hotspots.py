from typing import Annotated

from fastapi import APIRouter, Header, Query

from app.schemas.game import HotspotCreateRequest
from app.services.evidence_service import verify_bearer_token
from app.services.geo_utils import DEFAULT_NEARBY_RADIUS_M, MAX_NEARBY_RADIUS_M
from app.services.hotspot_service import (
    create_hotspot_from_evidence,
    list_nearby_hotspots,
)

router = APIRouter(prefix="/hotspots", tags=["Hotspots"])


@router.post("", status_code=201)
async def create_hotspot(
    payload: HotspotCreateRequest,
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Create a persistent garbage hotspot and spawn monster from verified evidence."""
    player_id = verify_bearer_token(authorization)
    return create_hotspot_from_evidence(
        evidence_id=payload.evidence_id,
        latitude=payload.coordinates.latitude,
        longitude=payload.coordinates.longitude,
        player_id=player_id,
    )


@router.get("/nearby")
async def get_nearby_hotspots(
    latitude: Annotated[float, Query(..., ge=-90.0, le=90.0)],
    longitude: Annotated[float, Query(..., ge=-180.0, le=180.0)],
    radius_metres: Annotated[float, Query(ge=10.0, le=MAX_NEARBY_RADIUS_M)] = DEFAULT_NEARBY_RADIUS_M,
) -> list[dict]:
    """List nearby garbage hotspots."""
    return list_nearby_hotspots(
        latitude=latitude,
        longitude=longitude,
        radius_metres=radius_metres,
    )
