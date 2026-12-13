"""Atomic territory restoration and cleanup XP issuance."""

from datetime import UTC, datetime
from uuid import UUID

from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError
from app.schemas.common import CleanupStatus, HotspotStatus
from app.services.progression import calculate_progression


def restore_hotspot_territory(
    hotspot_id: UUID,
    verification_id: UUID,
    claimant_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Mark cleanup verified, restore hotspot, deactivate monster, and award 500 XP."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    now_iso = datetime.now(UTC).isoformat()

    client.table("cleanup_verifications").update(
        {"status": CleanupStatus.VERIFIED.value, "verified_at": now_iso}
    ).eq("id", str(verification_id)).execute()

    client.table("hotspots").update(
        {
            "status": HotspotStatus.TERRITORY_RESTORED.value,
            "restored_at": now_iso,
            "updated_at": now_iso,
        }
    ).eq("id", str(hotspot_id)).execute()

    client.table("monsters").update({"is_defeated": True, "updated_at": now_iso}).eq(
        "hotspot_id", str(hotspot_id)
    ).execute()

    res = client.rpc(
        "award_xp_atomic",
        {
            "p_player_id": str(claimant_id),
            "p_xp_amount": 500,
            "p_reason": "verified_cleanup",
            "p_idempotency_key": f"cleanup:{hotspot_id}:{verification_id}",
        },
    ).execute()
    row = res.data[0]
    prog = calculate_progression(
        total_xp=int(row["new_xp"]),
        xp_earned=0 if row["already_awarded"] else 500,
    )

    client.table("audit_logs").insert(
        {
            "actor_id": str(claimant_id),
            "action": "territory_restored",
            "entity_type": "hotspot",
            "entity_id": str(hotspot_id),
            "metadata": {"verification_id": str(verification_id)},
        }
    ).execute()

    return {
        "hotspot_id": str(hotspot_id),
        "verification_id": str(verification_id),
        "status": HotspotStatus.TERRITORY_RESTORED.value,
        "restored_at": now_iso,
        "progression": prog.__dict__,
    }
