# Encerra processos travados na porta 5000 (Windows)
$connections = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
if (-not $connections) {
  Write-Host "Nenhum processo na porta 5000." -ForegroundColor Green
  exit 0
}
$pids = $connections.OwningProcess | Sort-Object -Unique
foreach ($procId in $pids) {
  $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
  if ($proc) {
    Write-Host "Encerrando $($proc.ProcessName) (PID $procId)..." -ForegroundColor Yellow
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
  }
}
Write-Host "Porta 5000 liberada." -ForegroundColor Green
