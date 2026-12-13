"""Centralized server-authoritative XP and reward engine."""

from uuid import UUID

from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError
from app.services.progression import ProgressionSnapshot, calculate_progression

REWARD_XP: dict[str, int] = {
    "verified_discovery": 50,
    "monster_capture": 100,
    "independent_confirmation": 25,
    "daily_mission": 75,
    "raid_completion": 200,
}


def award_xp(
    player_id: UUID,
    reward_type: str,
    idempotency_key: str,
    db_manager: SupabaseManager | None = None,
) -> tuple[ProgressionSnapshot, bool]:
    """Atomically award XP via PostgreSQL award_xp_atomic RPC.

    Returns (ProgressionSnapshot, already_awarded).
    """
    if reward_type not in REWARD_XP:
        raise AppError(400, "INVALID_REWARD_TYPE", f"Unsupported reward type: {reward_type}")

    xp_amount = REWARD_XP[reward_type]
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    res = client.rpc(
        "award_xp_atomic",
        {
            "p_player_id": str(player_id),
            "p_xp_amount": xp_amount,
            "p_reason": reward_type,
            "p_idempotency_key": idempotency_key,
        },
    ).execute()

    if not res.data:
        raise AppError(500, "REWARD_FAILED", "Failed to process XP reward.")

    row = res.data[0]
    already = bool(row["already_awarded"])
    snap = calculate_progression(
        total_xp=int(row["new_xp"]),
        xp_earned=0 if already else xp_amount,
    )
    return snap, already
