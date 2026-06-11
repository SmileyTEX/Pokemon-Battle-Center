Set-Location "$PSScriptRoot\..\soap-client-java"
Write-Host "Compilando cliente SOAP Java..." -ForegroundColor Yellow
mvn package
if ($LASTEXITCODE -eq 0) {
  Write-Host "JAR gerado em: target/pokemon-soap-client-1.0.0.jar" -ForegroundColor Green
} else {
  Write-Host "Falha na compilacao. Verifique JDK 17+ e Maven." -ForegroundColor Red
  exit 1
}
