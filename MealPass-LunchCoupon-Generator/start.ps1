$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root 'backend'
$frontendDir = Join-Path $root 'frontend'
$pythonExe = Join-Path $backendDir 'venv\Scripts\python.exe'

if (-not (Test-Path $pythonExe)) {
    $pythonExe = 'python'
}

Write-Host 'Starting MealPass Django backend on http://127.0.0.1:8000 ...' -ForegroundColor Green
$backendProc = Start-Process -FilePath $pythonExe -ArgumentList 'manage.py', 'runserver', '127.0.0.1:8000' -WorkingDirectory $backendDir -PassThru

try {
    Write-Host 'Starting MealPass Vite frontend on http://localhost:5173 ...' -ForegroundColor Cyan
    Set-Location $frontendDir
    npm run dev
} finally {
    if ($backendProc -and -not $backendProc.HasExited) {
        Stop-Process -Id $backendProc.Id -Force
    }
}
