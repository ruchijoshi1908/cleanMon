# CleanMon GO — Shared API Contract (Member 1 & Member 2)

Base URL: `/api`  
Swagger UI: `/docs`  
OpenAPI Schema: `/openapi.json`

## Conventions

- **Field naming**: `snake_case` consistently across all JSON payloads.
- **Image uploads**: `multipart/form-data`.
- **Authentication**: Protected endpoints require `Authorization: Bearer <supabase_jwt>`.
- **Backend Authority**: The backend is authoritative for all AI confidence, XP, verification status, and reward calculations. Never trust client-provided values for these fields.
- **Evidence IDs**: Server-generated `evidence_id` (UUID) links detection (`POST /api/ai/detect`), hotspot creation (`POST /api/hotspots`), monster capture (`POST /api/monsters/{id}/capture`), and cleanup verification (`POST /api/cleanup/verify`).
- **Standard Error Format**:
```json
{
  "success": false,
  "error": {
    "code": "FEATURE_NOT_IMPLEMENTED",
    "message": "This feature will be implemented in a later phase."
  }
}
```

## Endpoints Overview

| Method | Endpoint | Auth | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Implemented (Phase 1) |
| `POST` | `/api/ai/detect` | Bearer JWT | Planned (Phase 2) - 501 |
| `POST` | `/api/hotspots` | Bearer JWT | Planned (Phase 3) - 501 |
| `GET` | `/api/hotspots/nearby` | Public | Planned (Phase 3) - 501 |
| `GET` | `/api/monsters` | Public | Planned (Phase 3) - 501 |
| `POST` | `/api/monsters/{id}/capture` | Bearer JWT | Planned (Phase 3) - 501 |
| `POST` | `/api/evidence/verify` | Bearer JWT | Planned (Phase 3) - 501 |
| `GET` | `/api/authority/lookup` | Public | Planned (Phase 4) - 501 |
| `POST` | `/api/complaints` | Bearer JWT | Planned (Phase 4) - 501 |
| `GET` | `/api/complaints/{id}` | Bearer JWT | Planned (Phase 4) - 501 |
| `POST` | `/api/raids/{id}/join` | Bearer JWT | Planned (Phase 3) - 501 |
| `POST` | `/api/cleanup/verify` | Bearer JWT | Planned (Phase 4) - 501 |
| `GET` | `/api/leaderboard` | Public | Planned (Phase 3) - 501 |
| `GET` | `/api/impact` | Public | Planned (Phase 4) - 501 |
| `GET` | `/api/intel/metrics` | Public | Planned (Phase 2) - 501 |

---

### 1. `GET /api/health`
- **Purpose**: Service health and actual AI/database readiness.
- **Auth**: Public.
- **Status Codes**: `200 OK`
- **Example Response**:
```json
{
  "status": "ok",
  "service": "cleanmon-go-api",
  "version": "0.1.0",
  "environment": "development",
  "ai_ready": false,
  "database_ready": false
}
```

### 2. `POST /api/ai/detect` (Phase 2)
- **Purpose**: Upload garbage photo (`multipart/form-data`) for OpenVINO detection/classification.
- **Auth**: Bearer JWT.
- **Request**: `image` (file), `latitude` (float), `longitude` (float).
- **Response**: `evidence_id`, `waste_type`, `confidence`, `severity_score`, `remote_reporting_only`, `manual_review_required`, `detections`, `inference_latency_ms`, `device`, `captured_at`.
- **Status Codes**: `200 OK`, `422 Validation Error`, `501 Not Implemented` (current).

### 3. `POST /api/hotspots` (Phase 3)
- **Purpose**: Create a hotspot from server-generated `evidence_id`.
- **Auth**: Bearer JWT.
- **Request**: `evidence_id` (UUID), `coordinates` (`latitude`, `longitude`), `notes` (optional).
- **Status Codes**: `201 Created`, `422 Validation Error`, `501 Not Implemented` (current).

### 4. `GET /api/hotspots/nearby` (Phase 3)
- **Purpose**: Query hotspots within radius (metres) of GPS coordinates.
- **Auth**: Public.
- **Query Params**: `latitude`, `longitude`, `radius_metres`.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 5. `GET /api/monsters` (Phase 3)
- **Purpose**: List active monsters on the map.
- **Auth**: Public.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 6. `POST /api/monsters/{id}/capture` (Phase 3)
- **Purpose**: Capture a monster using fresh `evidence_id` and GPS.
- **Auth**: Bearer JWT.
- **Request**: `evidence_id` (UUID), `coordinates`.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 7. `POST /api/evidence/verify` (Phase 3)
- **Purpose**: Submit independent confirmation evidence for an existing hotspot.
- **Auth**: Bearer JWT.
- **Request**: `hotspot_id`, `evidence_id`, `coordinates`.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 8. `GET /api/authority/lookup` (Phase 4)
- **Purpose**: Identify responsible municipal ward and sanitation department from GPS.
- **Auth**: Public.
- **Query Params**: `latitude`, `longitude`.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 9. `POST /api/complaints` (Phase 4)
- **Purpose**: Generate a civic complaint draft (remains `draft` until user confirms submission).
- **Auth**: Bearer JWT.
- **Request**: `hotspot_id`, `evidence_id`, `description`.
- **Status Codes**: `201 Created`, `501 Not Implemented` (current).

### 10. `GET /api/complaints/{id}` (Phase 4)
- **Purpose**: Retrieve a civic complaint by ID.
- **Auth**: Bearer JWT.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 11. `POST /api/raids/{id}/join` (Phase 3)
- **Purpose**: Join a multiplayer raid boss encounter.
- **Auth**: Bearer JWT.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 12. `POST /api/cleanup/verify` (Phase 4)
- **Purpose**: Verify before-and-after cleanup evidence.
- **Auth**: Bearer JWT.
- **Request**: `hotspot_id`, `before_evidence_id`, `after_evidence_id`, `coordinates`.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 13. `GET /api/leaderboard` (Phase 3)
- **Purpose**: Retrieve player XP leaderboard.
- **Auth**: Public.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 14. `GET /api/impact` (Phase 4)
- **Purpose**: Retrieve real-world cleanup impact metrics.
- **Auth**: Public.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).

### 15. `GET /api/intel/metrics` (Phase 2)
- **Purpose**: Retrieve Intel OpenVINO inference performance metrics.
- **Auth**: Public.
- **Status Codes**: `200 OK`, `501 Not Implemented` (current).
