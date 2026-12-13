from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_intel_metrics_endpoint():
    response = client.get("/api/intel/metrics")
    assert response.status_code == 200
    data = response.json()
    assert data["runtime"] == "OpenVINO"
    assert "runtime_version" in data
    assert "available_devices" in data


def test_ai_detect_requires_auth():
    response = client.post(
        "/api/ai/detect",
        data={"latitude": 12.9716, "longitude": 77.5946},
        files={"image": ("test.jpg", b"fake", "image/jpeg")},
    )
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"
