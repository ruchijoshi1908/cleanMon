from fastapi import APIRouter

from app.core.exceptions import NotImplementedFeatureError

router = APIRouter(prefix="/complaints", tags=["Complaints"])


@router.post("")
async def create_complaint() -> None:
    """Generate a civic complaint draft (Phase 4)."""
    raise NotImplementedFeatureError("Complaint generation will be implemented in Phase 4.")


@router.get("/{id}")
async def get_complaint(id: str) -> None:
    """Retrieve a civic complaint by ID (Phase 4)."""
    raise NotImplementedFeatureError("Complaint retrieval will be implemented in Phase 4.")
