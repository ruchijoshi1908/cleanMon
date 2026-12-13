"""Coordinate-to-ward and municipal authority lookup service."""

from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError


def lookup_authority_by_coordinates(
    latitude: float,
    longitude: float,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Query PostGIS ward boundaries and return responsible municipal authority."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    ward_res = client.rpc(
        "find_ward_by_point",
        {"p_latitude": latitude, "p_longitude": longitude},
    ).execute()

    wards = ward_res.data or []
    if not wards:
        return {
            "status": "unsupported_coverage",
            "ward": None,
            "authority": None,
            "source_verified": False,
            "coordinates": {"latitude": latitude, "longitude": longitude},
        }

    ward = wards[0]
    auth_res = (
        client.table("authorities")
        .select("*")
        .eq("ward_id", str(ward["ward_id"]))
        .limit(1)
        .execute()
    )
    authority = auth_res.data[0] if auth_res.data else None

    return {
        "status": "matched" if len(wards) == 1 else "ambiguous_boundary",
        "ward": {
            "id": ward["ward_id"],
            "ward_code": ward["ward_code"],
            "name": ward["ward_name"],
            "jurisdiction": ward["jurisdiction"],
        },
        "authority": (
            {
                "id": authority["id"],
                "department": authority["department"],
                "public_contact": authority.get("public_contact"),
                "source_url": authority.get("source_url"),
            }
            if authority
            else None
        ),
        "source_verified": bool(authority and authority.get("source_url")),
        "coordinates": {"latitude": latitude, "longitude": longitude},
    }
