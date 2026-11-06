# Kill any process using port 3000 (Vite dev server)
$connections = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($connections) {
  $connections | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
  Write-Host "Killed Vite on port 3000"
} else {
  Write-Host "Port 3000 is free"
}
Write-Host ""
Write-Host "Now run: npm run dev"
