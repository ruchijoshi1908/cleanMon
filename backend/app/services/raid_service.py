"""Asynchronous multiplayer raid service."""

from uuid import UUID

from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError
from app.services.hotspot_service import _ensure_player_exists


def join_raid(
    raid_id: UUID,
    player_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Join an active multiplayer raid."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    _ensure_player_exists(client, player_id)

    r_res = client.table("raids").select("*").eq("id", str(raid_id)).execute()
    if not r_res.data:
        raise AppError(404, "RAID_NOT_FOUND", "Raid not found.")
    raid = r_res.data[0]
    if raid["status"] != "active":
        raise AppError(400, "RAID_NOT_ACTIVE", "Raid is no longer active.")

    members_res = (
        client.table("raid_members").select("id,player_id").eq("raid_id", str(raid_id)).execute()
    )
    members = members_res.data or []
    if any(str(m["player_id"]) == str(player_id) for m in members):
        raise AppError(409, "ALREADY_JOINED", "Player has already joined this raid.")
    if len(members) >= int(raid["max_participants"]):
        raise AppError(409, "RAID_FULL", "Raid has reached maximum participants.")

    ins = (
        client.table("raid_members")
        .insert({"raid_id": str(raid_id), "player_id": str(player_id)})
        .execute()
    )
    row = ins.data[0]
    return {
        "raid_id": str(raid_id),
        "player_id": str(player_id),
        "status": raid["status"],
        "joined_at": row["joined_at"],
    }
