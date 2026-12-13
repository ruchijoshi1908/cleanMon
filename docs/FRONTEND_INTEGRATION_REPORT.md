# CleanMon GO — Frontend-Backend Integration Report (Phase 5)

- **Backend Base URL (Local)**: `http://127.0.0.1:8000/api`
- **CORS Allowed Origins**: `http://localhost:5173`, `http://127.0.0.1:5173`
- **Authentication**: `Authorization: Bearer <supabase_jwt>` on all protected endpoints.

| Feature | Endpoint | Method | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Health & Readiness | `/api/health` | `GET` | Verified | Returns `ai_ready: true`, `database_ready: true` |
| AI Waste Detection | `/api/ai/detect` | `POST` | Verified | `multipart/form-data` (`image`, `latitude`, `longitude`) |
| Hotspot Creation | `/api/hotspots` | `POST` | Implemented | Uses server-generated `evidence_id` |
| Nearby Hotspots | `/api/hotspots/nearby` | `GET` | Implemented | Query: `latitude`, `longitude`, `radius_metres` |
| Active Monsters | `/api/monsters` | `GET` | Implemented | Returns active non-defeated monsters |
| Monster Capture | `/api/monsters/{id}/capture` | `POST` | Implemented | Requires fresh `evidence_id` + GPS within 50m |
| Evidence Confirmation | `/api/evidence/verify` | `POST` | Implemented | Independent confirmation (+25 XP) |
| Authority Lookup | `/api/authority/lookup` | `GET` | Implemented | PostGIS `ST_Covers` ward lookup |
| Civic Complaint Draft | `/api/complaints` | `POST` | Implemented | Creates `draft` complaint (never auto-submitted) |
| Complaint Retrieval | `/api/complaints/{id}` | `GET` | Implemented | Authenticated retrieval |
| Multiplayer Raid Join | `/api/raids/{id}/join` | `POST` | Implemented | Enforces `max_participants` |
| Cleanup Verification | `/api/cleanup/verify` | `POST` | Implemented | ORB+RANSAC scene similarity + OpenVINO reduction |
| Cleanup Confirmation | `/api/cleanup/{verification_id}/confirm` | `POST` | Implemented | Independent validator triggers atomic restoration (+500 XP) |
| Leaderboard | `/api/leaderboard` | `GET` | Implemented | Ordered by `xp DESC, created_at ASC` |
| Impact Metrics | `/api/impact` | `GET` | Implemented | Live DB counts |
| Intel Metrics | `/api/intel/metrics` | `GET` | Verified | Real OpenVINO latency & memory |
