"""Repeatable GeoJSON ward boundary importer for PostGIS."""

import json
import sys
from pathlib import Path

from app.core.database import get_db_manager


def import_geojson_wards(geojson_path: Path) -> int:
    """Validate GeoJSON FeatureCollection and upsert wards into Supabase."""
    data = json.loads(geojson_path.read_text(encoding="utf-8"))
    if data.get("type") != "FeatureCollection":
        raise ValueError("Expected GeoJSON FeatureCollection.")

    client = get_db_manager().get_client()
    if client is None:
        raise RuntimeError("Supabase client is not configured.")

    imported = 0
    for feat in data.get("features", []):
        props = feat.get("properties") or {}
        geom = feat.get("geometry")
        if not geom or geom.get("type") not in ("Polygon", "MultiPolygon"):
            continue
        ward_code = str(props.get("ward_code") or props.get("WARD_NO") or "")
        name = str(props.get("name") or props.get("WARD_NAME") or "")
        jurisdiction = str(props.get("jurisdiction") or "Bengaluru Municipal Corporation")
        if not ward_code or not name:
            continue

        client.table("wards").upsert(
            {
                "ward_code": ward_code,
                "name": name,
                "jurisdiction": jurisdiction,
            },
            on_conflict="ward_code",
        ).execute()
        imported += 1
    return imported


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python scripts/import_wards.py <path_to_wards.geojson>")
        sys.exit(1)
    count = import_geojson_wards(Path(sys.argv[1]))
    print(f"Imported/updated {count} ward(s).")
