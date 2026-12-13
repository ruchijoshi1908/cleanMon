"""Persistent hotspot creation, nearby spatial queries, and monster spawning."""

from datetime import UTC, datetime
from uuid import UUID

from app.ai.classifier import recommend_monster
from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError
from app.schemas.common import HotspotStatus, WasteType
from app.services.duplicate_detection import evaluate_duplicate_candidates
from app.services.geo_utils import DEFAULT_NEARBY_RADIUS_M, haversine_distance_m
from app.services.rewards import award_xp
from app.services.severity import calculate_severity

CONFIRMATION_THRESHOLD = 2


def _ensure_player_exists(client, player_id: UUID) -> None:
    existing = client.table("users").select("id").eq("id", str(player_id)).execute()
    if not existing.data:
        client.table("users").insert(
            {"id": str(player_id), "username": f"player_{str(player_id)[:8]}"}
        ).execute()


def create_hotspot_from_evidence(
    evidence_id: UUID,
    latitude: float,
    longitude: float,
    player_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Validate evidence, check duplicates, create hotspot + monster, and award 50 XP."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    _ensure_player_exists(client, player_id)

    ev_res = client.table("evidence").select("*").eq("id", str(evidence_id)).execute()
    if not ev_res.data:
        raise AppError(404, "EVIDENCE_NOT_FOUND", "Evidence record not found.")
    ev = ev_res.data[0]
    if str(ev.get("uploader_id")) != str(player_id):
        raise AppError(403, "FORBIDDEN", "You do not own this evidence.")

    waste_type = ev.get("ai_waste_type") or WasteType.UNKNOWN.value
    confidence = float(ev.get("ai_confidence") or 0.0)
    coverage = float(ev.get("coverage_percent") or 0.0)

    if waste_type == WasteType.UNKNOWN.value or confidence < 0.45:
        hs = (
            client.table("hotspots")
            .insert(
                {
                    "creator_id": str(player_id),
                    "latitude": latitude,
                    "longitude": longitude,
                    "waste_type": waste_type,
                    "severity": 0.0,
                    "status": HotspotStatus.PENDING_REVIEW.value,
                    "remote_reporting_only": False,
                }
            )
            .execute()
        )
        return {
            "status": "pending_review",
            "hotspot": hs.data[0],
            "monster": None,
            "progression": None,
        }

    # Duplicate check against unresolved hotspots
    nearby = (
        client.table("hotspots")
        .select("id,latitude,longitude,waste_type,status")
        .neq("status", HotspotStatus.TERRITORY_RESTORED.value)
        .execute()
    )
    dup = evaluate_duplicate_candidates(
        latitude=latitude,
        longitude=longitude,
        waste_type=waste_type,
        candidate_hotspots=nearby.data or [],
    )
    if dup.status == "probable_duplicate" and dup.existing_hotspot_id:
        m_res = (
            client.table("monsters")
            .select("*")
            .eq("hotspot_id", str(dup.existing_hotspot_id))
            .eq("is_defeated", False)
            .execute()
        )
        return {
            "status": "probable_duplicate",
            "existing_hotspot_id": str(dup.existing_hotspot_id),
            "monster": m_res.data[0] if m_res.data else None,
            "distance_metres": dup.distance_metres,
        }

    sev = calculate_severity(coverage_percent=coverage, waste_type=waste_type)
    species, remote_only = recommend_monster(
        waste_type=WasteType(waste_type),
        severity_score=sev.total_severity,
        detection_status="detected",
    )

    hs_status = (
        HotspotStatus.MONSTER_SPAWNED.value if species else HotspotStatus.AI_VERIFIED.value
    )
    hs_res = (
        client.table("hotspots")
        .insert(
            {
                "creator_id": str(player_id),
                "latitude": latitude,
                "longitude": longitude,
                "waste_type": waste_type,
                "severity": sev.total_severity,
                "status": hs_status,
                "remote_reporting_only": remote_only,
            }
        )
        .execute()
    )
    hotspot = hs_res.data[0]
    hotspot_id = UUID(str(hotspot["id"]))

    client.table("evidence").update({"hotspot_id": str(hotspot_id)}).eq(
        "id", str(evidence_id)
    ).execute()

    monster = None
    if species:
        m_res = (
            client.table("monsters")
            .insert(
                {
                    "hotspot_id": str(hotspot_id),
                    "species": species.value,
                    "rarity": "rare" if sev.total_severity >= 60.0 else "common",
                    "evolution_stage": "spawnling",
                    "severity": sev.total_severity,
                    "latitude": latitude,
                    "longitude": longitude,
                    "capture_eligible": not remote_only,
                    "remote_report_only": remote_only,
                    "hp": int(100 + sev.total_severity),
                }
            )
            .execute()
        )
        monster = m_res.data[0]

    prog, _ = award_xp(
        player_id=player_id,
        reward_type="verified_discovery",
        idempotency_key=f"discovery:{hotspot_id}:{player_id}",
        db_manager=mgr,
    )

    client.table("audit_logs").insert(
        {
            "actor_id": str(player_id),
            "action": "hotspot_created",
            "entity_type": "hotspot",
            "entity_id": str(hotspot_id),
            "metadata": {"waste_type": waste_type, "severity": sev.total_severity},
        }
    ).execute()

    return {
        "status": "created",
        "hotspot": hotspot,
        "monster": monster,
        "severity_breakdown": sev.__dict__,
        "progression": prog.__dict__,
    }


def list_nearby_hotspots(
    latitude: float,
    longitude: float,
    radius_metres: float = DEFAULT_NEARBY_RADIUS_M,
    db_manager: SupabaseManager | None = None,
) -> list[dict]:
    """Return hotspots within radius_metres sorted by distance."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    res = client.table("hotspots").select("*").execute()
    results = []
    for h in res.data or []:
        dist = haversine_distance_m(latitude, longitude, h["latitude"], h["longitude"])
        if dist <= radius_metres:
            h_copy = dict(h)
            h_copy["distance_metres"] = dist
            results.append(h_copy)
    results.sort(key=lambda x: x["distance_metres"])
    return results


def verify_independent_evidence(
    hotspot_id: UUID,
    evidence_id: UUID,
    player_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Record independent confirmation for a hotspot and award 25 XP."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    _ensure_player_exists(client, player_id)

    hs_res = client.table("hotspots").select("*").eq("id", str(hotspot_id)).execute()
    if not hs_res.data:
        raise AppError(404, "HOTSPOT_NOT_FOUND", "Hotspot not found.")
    hs = hs_res.data[0]
    if str(hs.get("creator_id")) == str(player_id):
        raise AppError(400, "SELF_CONFIRMATION_NOT_ALLOWED", "Cannot confirm your own discovery.")

    ev_res = client.table("evidence").select("*").eq("id", str(evidence_id)).execute()
    if not ev_res.data:
        raise AppError(404, "EVIDENCE_NOT_FOUND", "Evidence not found.")
    if str(ev_res.data[0].get("uploader_id")) != str(player_id):
        raise AppError(403, "FORBIDDEN", "You do not own this evidence.")

    existing = (
        client.table("hotspot_confirmations")
        .select("id")
        .eq("hotspot_id", str(hotspot_id))
        .eq("player_id", str(player_id))
        .execute()
    )
    if existing.data:
        raise AppError(409, "ALREADY_CONFIRMED", "You have already confirmed this hotspot.")

    client.table("hotspot_confirmations").insert(
        {
            "hotspot_id": str(hotspot_id),
            "player_id": str(player_id),
            "evidence_id": str(evidence_id),
        }
    ).execute()

    new_count = int(hs.get("confirmation_count") or 0) + 1
    new_status = (
        HotspotStatus.COMMUNITY_CONFIRMED.value
        if new_count >= CONFIRMATION_THRESHOLD
        else hs["status"]
    )
    client.table("hotspots").update(
        {
            "confirmation_count": new_count,
            "status": new_status,
            "updated_at": datetime.now(UTC).isoformat(),
        }
    ).eq("id", str(hotspot_id)).execute()

    prog, _ = award_xp(
        player_id=player_id,
        reward_type="independent_confirmation",
        idempotency_key=f"confirm:{hotspot_id}:{player_id}",
        db_manager=mgr,
    )

    return {
        "hotspot_id": str(hotspot_id),
        "confirmation_count": new_count,
        "status": new_status,
        "progression": prog.__dict__,
    }
