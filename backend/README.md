# CleanMon GO Backend (Phase 1)

## Windows Installation & Setup

1. **Create virtual environment** (from `backend/`):
   ```powershell
   py -3.13 -m venv .venv
   ```
2. **Install dependencies**:
   ```powershell
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt -r requirements-dev.txt
   ```
3. **Environment setup**:
   Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
   To enable Supabase, enter `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env` and set `DATABASE_ENABLED=true`. Never expose `SUPABASE_SERVICE_ROLE_KEY` to frontend clients.

4. **Database schema installation**:
   Run `database/schema.sql` (and optionally `database/seed.sql`) in your Supabase SQL Editor.

5. **Start the backend**:
   ```powershell
   .\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
   ```

6. **Swagger Documentation**:
   Open `http://127.0.0.1:8000/docs`

7. **Run Tests & Linter**:
   ```powershell
   .\.venv\Scripts\python.exe -m pytest -q
   .\.venv\Scripts\python.exe -m ruff check app tests
   ```

## Known Limitations (Phase 1)
- Only `GET /api/health` is implemented; all other 14 endpoints return HTTP `501 FEATURE_NOT_IMPLEMENTED`.
- `database_ready` remains `false` until valid Supabase credentials are configured and `wards` table connectivity succeeds.
- `ai_ready` remains `false` until Phase 2 (Intel OpenVINO).
