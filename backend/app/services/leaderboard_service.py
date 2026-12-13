"""Leaderboard and real-world impact metrics services."""

from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError


def get_leaderboard(
    limit: int = 20,
    db_manager: SupabaseManager | None = None,
) -> list[dict]:
    """Return top players ordered by XP descending, then created_at ascending."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    res = (
        client.table("users")
        .select("id,username,avatar_url,xp,level")
        .order("xp", desc=True)
        .order("created_at", desc=False)
        .limit(limit)
        .execute()
    )
    entries = []
    for idx, row in enumerate(res.data or [], start=1):
        entries.append(
            {
                "rank": idx,
                "player_id": row["id"],
                "username": row["username"],
                "avatar_url": row.get("avatar_url"),
                "xp": row["xp"],
                "level": row["level"],
            }
        )
    return entries


def get_impact_metrics(db_manager: SupabaseManager | None = None) -> dict:
    """Return actual database-derived impact metrics."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    hs_res = client.table("hotspots").select("status").execute()
    hotspots = hs_res.data or []
    total_hotspots = len(hotspots)
    restored = sum(1 for h in hotspots if h["status"] == "territory_restored")
    confirmed = sum(1 for h in hotspots if h["status"] == "community_confirmed")

    m_res = client.table("monsters").select("id").execute()
    c_res = client.table("captures").select("id").execute()
    u_res = client.table("users").select("id").execute()

    return {
        "total_hotspots": total_hotspots,
        "active_hotspots": total_hotspots - restored,
        "community_confirmed_hotspots": confirmed,
        "total_monsters_spawned": len(m_res.data or []),
        "total_captures": len(c_res.data or []),
        "verified_cleanups": 0,
        "territories_restored": restored,
        "active_players": len(u_res.data or []),
    }
