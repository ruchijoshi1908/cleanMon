from typing import Annotated

from fastapi import APIRouter, File, Form, Header, UploadFile

from app.schemas.ai import AIDetectResponse
from app.schemas.common import Coordinates
from app.services.detection_service import process_detection_request
from app.services.evidence_service import verify_bearer_token

router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/detect", response_model=AIDetectResponse)
async def detect_garbage(
    image: Annotated[UploadFile, File(...)],
    latitude: Annotated[float, Form(...)],
    longitude: Annotated[float, Form(...)],
    authorization: Annotated[str | None, Header()] = None,
) -> AIDetectResponse:
    """Detect and classify garbage from uploaded image using local OpenVINO."""
    uploader_id = verify_bearer_token(authorization)
    coords = Coordinates(latitude=latitude, longitude=longitude)
    raw_bytes = await image.read()
    return process_detection_request(
        raw_bytes=raw_bytes,
        latitude=coords.latitude,
        longitude=coords.longitude,
        uploader_id=uploader_id,
    )
