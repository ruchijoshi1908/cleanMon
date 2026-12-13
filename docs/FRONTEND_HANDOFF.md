# CleanMon GO — Frontend Integration Handoff (Member 1: Ruchi)

## 1. Root Cause of Previous Blockers
- **Why backend was unreachable**: FastAPI (`uvicorn`) is a local process on Member 2's machine and was not running.
- **Why `authority/lookup`, `complaints`, `cleanup/verify` appeared as 501**: Ruchi was inspecting `origin/feature/member1-game` (which had no backend) or an older Phase 1/2 snapshot. All 16 endpoints are implemented on `origin/feature/member2-ai` (0 remaining `501` routes).
- **Database migrations**: `database/schema.sql` (14 base tables) is applied, while `database/migrations/003_game_engine.sql` and `database/migrations/004_civic_cleanup.sql` still need to be executed in the Supabase SQL Editor.

## 2. Backend Startup & URLs
```powershell
cd "C:\Users\lethe\cleanMon-repo"
.\scripts\start-backend.ps1
```
- **Base URL (same machine)**: `http://127.0.0.1:8000/api`
- **Swagger UI**: `http://127.0.0.1:8000/docs`
- **OpenAPI JSON**: `http://127.0.0.1:8000/openapi.json` (also exported to `docs/openapi.json`)
- **Cross-laptop note**: `127.0.0.1` on Ruchi's laptop refers to her own laptop. To connect from another laptop on the same Wi-Fi/LAN, run Uvicorn with `--host 0.0.0.0 --port 8000`, add Ruchi's origin to `CORS_ORIGINS` in `backend/.env`, and use Member 2's LAN IP (e.g. `http://<MEMBER2_LAN_IP>:8000/api`).

## 3. Authentication Flow (Supabase JWT)
- Frontend uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` **only** (never `SUPABASE_SERVICE_ROLE_KEY`).
- After `supabase.auth.signInWithPassword(...)`, retrieve `session.access_token`.
- Send `Authorization: Bearer <access_token>` on all protected endpoints (`POST /api/ai/detect`, `POST /api/hotspots`, `POST /api/monsters/{id}/capture`, `POST /api/evidence/verify`, `POST /api/raids/{id}/join`, `POST /api/complaints`, `GET /api/complaints/{id}`, `POST /api/cleanup/verify`, `POST /api/cleanup/{verification_id}/confirm`).

## 4. Multipart Image Upload Example (`POST /api/ai/detect`)
```ts
const form = new FormData();
form.append("image", file);
form.append("latitude", String(lat));
form.append("longitude", String(lng));

const res = await fetch(`${API_BASE}/ai/detect`, {
  method: "POST",
  headers: { Authorization: `Bearer ${accessToken}` },
  body: form,
});
```
