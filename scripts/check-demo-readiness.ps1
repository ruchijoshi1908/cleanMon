# CleanMon GO — Windows Demo Readiness Check
$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RepoRoot "backend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"

Write-Host "=== CleanMon GO Demo Readiness Check ===" -ForegroundColor Cyan

if (Test-Path $VenvPython) {
    $pyVer = & $VenvPython --version
    Write-Host "[PASS] Python venv: $pyVer" -ForegroundColor Green
} else {
    Write-Host "[FAIL] Missing backend\.venv" -ForegroundColor Red
    exit 1
}

$EnvFile = Join-Path $BackendDir ".env"
if (Test-Path $EnvFile) {
    Write-Host "[PASS] backend\.env present (secrets hidden)" -ForegroundColor Green
} else {
    Write-Host "[WARN] backend\.env missing — copy from .env.example" -ForegroundColor Yellow
}

$ModelXml = Join-Path $BackendDir "models\openvino\model.xml"
$ModelBin = Join-Path $BackendDir "models\openvino\model.bin"
if ((Test-Path $ModelXml) -and (Test-Path $ModelBin)) {
    Write-Host "[PASS] OpenVINO IR model files present" -ForegroundColor Green
} else {
    Write-Host "[FAIL] Missing OpenVINO model files — run scripts/download_model.py and convert_model.py" -ForegroundColor Red
}

Push-Location $BackendDir
try {
    $check = & $VenvPython -c "from app.core.database import get_db_manager; from app.ai.model_loader import get_model_loader; print('db=' + str(get_db_manager().check_connectivity())); print('ai=' + str(get_model_loader().initialize()))"
    Write-Host "[INFO] Runtime check: $check" -ForegroundColor Cyan
} finally {
    Pop-Location
}
