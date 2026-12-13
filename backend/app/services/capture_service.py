"""Monster listing and capture verification engine."""

from datetime import UTC, datetime
from uuid import UUID

from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError
from app.services.geo_utils import CAPTURE_RADIUS_M, haversine_distance_m
from app.services.hotspot_service import _ensure_player_exists
from app.services.rewards import award_xp

EVIDENCE_FRESHNESS_SECONDS = 600  # 10 minutes


def list_active_monsters(db_manager: SupabaseManager | None = None) -> list[dict]:
    """List active monsters on the map."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")
    res = client.table("monsters").select("*").eq("is_defeated", False).execute()
    return res.data or []


def capture_monster(
    monster_id: UUID,
    evidence_id: UUID,
    latitude: float,
    longitude: float,
    player_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Validate fresh evidence & GPS proximity, record capture, and award 100 XP."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    _ensure_player_exists(client, player_id)

    m_res = client.table("monsters").select("*").eq("id", str(monster_id)).execute()
    if not m_res.data:
        raise AppError(404, "MONSTER_NOT_FOUND", "Monster not found.")
    monster = m_res.data[0]

    if monster.get("is_defeated"):
        raise AppError(400, "MONSTER_DEFEATED", "This monster has already been defeated.")
    if monster.get("remote_report_only") or not monster.get("capture_eligible", True):
        raise AppError(
            400,
            "CAPTURE_RESTRICTED",
            "Suspected hazardous monsters are remote-report-only and cannot be captured physically.",
        )

    ev_res = client.table("evidence").select("*").eq("id", str(evidence_id)).execute()
    if not ev_res.data:
        raise AppError(404, "EVIDENCE_NOT_FOUND", "Evidence not found.")
    ev = ev_res.data[0]
    if str(ev.get("uploader_id")) != str(player_id):
        raise AppError(403, "FORBIDDEN", "You do not own this evidence.")

    # Check evidence freshness
    captured_at = datetime.fromisoformat(ev["captured_at"])
    age_seconds = (datetime.now(UTC) - captured_at).total_seconds()
    if age_seconds > EVIDENCE_FRESHNESS_SECONDS:
        raise AppError(400, "EVIDENCE_EXPIRED", "Evidence is older than 10 minutes.")

    # Check GPS proximity
    m_lat = monster.get("latitude")
    m_lon = monster.get("longitude")
    if m_lat is not None and m_lon is not None:
        dist = haversine_distance_m(latitude, longitude, m_lat, m_lon)
        if dist > CAPTURE_RADIUS_M:
            raise AppError(
                400,
                "OUT_OF_CAPTURE_RANGE",
                f"Player is {dist}m away; must be within {CAPTURE_RADIUS_M}m.",
            )

    # Check duplicate capture
    dup_cap = (
        client.table("captures")
        .select("id")
        .eq("player_id", str(player_id))
        .eq("monster_id", str(monster_id))
        .execute()
    )
    if dup_cap.data:
        raise AppError(409, "ALREADY_CAPTURED", "You have already captured this monster.")

    cap_res = (
        client.table("captures")
        .insert(
            {
                "player_id": str(player_id),
                "monster_id": str(monster_id),
                "evidence_id": str(evidence_id),
            }
        )
        .execute()
    )
    capture = cap_res.data[0]

    prog, _ = award_xp(
        player_id=player_id,
        reward_type="monster_capture",
        idempotency_key=f"capture:{monster_id}:{player_id}",
        db_manager=mgr,
    )

    client.table("audit_logs").insert(
        {
            "actor_id": str(player_id),
            "action": "monster_captured",
            "entity_type": "monster",
            "entity_id": str(monster_id),
            "metadata": {"capture_id": capture["id"]},
        }
    ).execute()

    return {
        "capture_id": capture["id"],
        "monster_id": str(monster_id),
        "player_id": str(player_id),
        "xp_awarded": prog.xp_earned,
        "captured_at": capture["captured_at"],
        "progression": prog.__dict__,
    }
