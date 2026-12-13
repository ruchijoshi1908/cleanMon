from datetime import UTC, datetime
from uuid import uuid4

import pytest
from pydantic import ValidationError

from app.schemas.ai import AIDetectResponse
from app.schemas.common import Coordinates, HotspotStatus, WasteType
from app.schemas.game import CaptureResponse


def test_invalid_latitude_and_longitude_rejected():
    with pytest.raises(ValidationError):
        Coordinates(latitude=91.0, longitude=77.5)
    with pytest.raises(ValidationError):
        Coordinates(latitude=-91.0, longitude=77.5)
    with pytest.raises(ValidationError):
        Coordinates(latitude=12.9, longitude=181.0)
    with pytest.raises(ValidationError):
        Coordinates(latitude=12.9, longitude=-181.0)


def test_invalid_confidence_and_severity_rejected():
    with pytest.raises(ValidationError):
        AIDetectResponse(
            evidence_id=uuid4(),
            waste_type=WasteType.PLASTIC,
            confidence=1.5,
            severity_score=50.0,
            inference_latency_ms=10.0,
            device="CPU",
            captured_at=datetime.now(UTC),
        )
    with pytest.raises(ValidationError):
        AIDetectResponse(
            evidence_id=uuid4(),
            waste_type=WasteType.PLASTIC,
            confidence=0.8,
            severity_score=105.0,
            inference_latency_ms=10.0,
            device="CPU",
            captured_at=datetime.now(UTC),
        )


def test_invalid_enum_and_negative_xp_rejected():
    with pytest.raises(ValueError):
        HotspotStatus("not_a_valid_status")
    with pytest.raises(ValidationError):
        CaptureResponse(
            capture_id=uuid4(),
            monster_id=uuid4(),
            player_id=uuid4(),
            xp_awarded=-10,
            captured_at=datetime.now(UTC),
        )
