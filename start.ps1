$ErrorActionPreference = "Stop"

$backendDir = Join-Path $PSScriptRoot "backend"
$frontendDir = Join-Path $PSScriptRoot "frontend"

Write-Host "Menjalankan InventoryFlow (Backend :8000 + Frontend :5173)..." -ForegroundColor Cyan
Write-Host "Tekan Ctrl+C untuk menghentikan keduanya." -ForegroundColor Yellow

$backend = Start-Process -FilePath "php" `
    -ArgumentList "artisan", "serve", "--port=8000" `
    -WorkingDirectory $backendDir `
    -NoNewWindow `
    -PassThru

$frontend = Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c", "npm run dev" `
    -WorkingDirectory $frontendDir `
    -NoNewWindow `
    -PassThru

try {
    Wait-Process -Id $backend.Id, $frontend.Id
}
finally {
    Write-Host "`nMenghentikan server backend & frontend..." -ForegroundColor Yellow
    if ($backend -and !$backend.HasExited) {
        Stop-Process -Id $backend.Id -Force -ErrorAction SilentlyContinue
    }
    if ($frontend -and !$frontend.HasExited) {
        Stop-Process -Id $frontend.Id -Force -ErrorAction SilentlyContinue
    }
}
