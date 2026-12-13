"""Deterministic civic complaint draft generation and retrieval."""

from uuid import UUID

from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError
from app.schemas.common import ComplaintStatus
from app.services.authority_service import lookup_authority_by_coordinates


def generate_complaint_draft(
    hotspot_id: UUID,
    evidence_id: UUID,
    description: str,
    player_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Create a civic complaint draft (never auto-submitted to government)."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    hs_res = client.table("hotspots").select("*").eq("id", str(hotspot_id)).execute()
    if not hs_res.data:
        raise AppError(404, "HOTSPOT_NOT_FOUND", "Hotspot not found.")
    hs = hs_res.data[0]

    existing = (
        client.table("complaints")
        .select("id,status")
        .eq("hotspot_id", str(hotspot_id))
        .in_("status", ["draft", "submitted", "acknowledged"])
        .execute()
    )
    if existing.data:
        raise AppError(
            409,
            "COMPLAINT_ALREADY_EXISTS",
            "An active complaint already exists for this hotspot.",
        )

    auth_lookup = lookup_authority_by_coordinates(hs["latitude"], hs["longitude"], db_manager=mgr)
    authority_id = auth_lookup["authority"]["id"] if auth_lookup.get("authority") else None
    ward_id = auth_lookup["ward"]["id"] if auth_lookup.get("ward") else None

    ins = (
        client.table("complaints")
        .insert(
            {
                "hotspot_id": str(hotspot_id),
                "authority_id": authority_id,
                "ward_id": ward_id,
                "evidence_id": str(evidence_id),
                "created_by": str(player_id),
                "description": description,
                "status": ComplaintStatus.DRAFT.value,
            }
        )
        .execute()
    )
    return ins.data[0]


def get_complaint_by_id(
    complaint_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Retrieve a civic complaint by ID."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    res = client.table("complaints").select("*").eq("id", str(complaint_id)).execute()
    if not res.data:
        raise AppError(404, "COMPLAINT_NOT_FOUND", "Complaint not found.")
    return res.data[0]
