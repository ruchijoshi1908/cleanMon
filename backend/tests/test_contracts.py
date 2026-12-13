from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_all_15_planned_routes_registered():
    openapi = client.get("/openapi.json").json()
    paths = openapi["paths"]
    expected_paths = {
        "/api/health",
        "/api/ai/detect",
        "/api/hotspots",
        "/api/hotspots/nearby",
        "/api/monsters",
        "/api/monsters/{id}/capture",
        "/api/evidence/verify",
        "/api/authority/lookup",
        "/api/complaints",
        "/api/complaints/{id}",
        "/api/raids/{id}/join",
        "/api/cleanup/verify",
        "/api/leaderboard",
        "/api/impact",
        "/api/intel/metrics",
    }
    assert expected_paths.issubset(set(paths.keys()))
