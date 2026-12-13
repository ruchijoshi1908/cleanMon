# CleanMon GO — Start FastAPI Backend (Windows)
$RepoRoot = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RepoRoot "backend"
$VenvUvicorn = Join-Path $BackendDir ".venv\Scripts\uvicorn.exe"

if (-not (Test-Path $VenvUvicorn)) {
    Write-Host "Error: backend\.venv\Scripts\uvicorn.exe not found." -ForegroundColor Red
    exit 1
}

Write-Host "Starting CleanMon GO API at http://127.0.0.1:8000 (Swagger: /docs)..." -ForegroundColor Cyan
Push-Location $BackendDir
try {
    & $VenvUvicorn app.main:app --reload --host 127.0.0.1 --port 8000
} finally {
    Pop-Location
}
