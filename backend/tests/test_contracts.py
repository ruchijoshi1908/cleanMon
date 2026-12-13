import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

PLANNED_ROUTES = [
    ("GET", "/api/health"),
    ("POST", "/api/ai/detect"),
    ("POST", "/api/hotspots"),
    ("GET", "/api/hotspots/nearby"),
    ("GET", "/api/monsters"),
    ("POST", "/api/monsters/123/capture"),
    ("POST", "/api/evidence/verify"),
    ("GET", "/api/authority/lookup"),
    ("POST", "/api/complaints"),
    ("GET", "/api/complaints/123"),
    ("POST", "/api/raids/123/join"),
    ("POST", "/api/cleanup/verify"),
    ("GET", "/api/leaderboard"),
    ("GET", "/api/impact"),
    ("GET", "/api/intel/metrics"),
]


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


@pytest.mark.parametrize("method,path", PLANNED_ROUTES[1:])
def test_unimplemented_endpoints_return_501(method: str, path: str):
    response = client.request(method, path)
    assert response.status_code == 501
    body = response.json()
    assert body["success"] is False
    assert body["error"]["code"] == "FEATURE_NOT_IMPLEMENTED"
    assert isinstance(body["error"]["message"], str)
