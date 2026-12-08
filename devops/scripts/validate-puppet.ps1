$ErrorActionPreference = "Stop"

$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$PuppetDir = Join-Path $RepoRoot "devops\puppet"

Write-Host "==> Nestify Puppet 8 Local Validator (Windows)" -ForegroundColor Cyan

# Option 1: Docker Desktop (recommended on Windows for real Linux Puppet 8 binary validation)
$DockerCmd = Get-Command docker -ErrorAction SilentlyContinue
if ($DockerCmd) {
    $dockerRunning = $false
    try {
        docker info --format '{{.ServerVersion}}' *> $null
        if ($LASTEXITCODE -eq 0) { $dockerRunning = $true }
    } catch {
        $dockerRunning = $false
    }

    if ($dockerRunning) {
        Write-Host "==> Docker daemon detected. Building & running Ubuntu Puppet 8 validation container..." -ForegroundColor Green
        docker build -f (Join-Path $PuppetDir "Dockerfile.validate") -t nestify-puppet-validate $PuppetDir
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
        docker run --rm nestify-puppet-validate
        exit $LASTEXITCODE
    } else {
        Write-Host "Docker CLI found, but Docker Desktop daemon is not running." -ForegroundColor Yellow
    }
}

# Option 2: Puppet PDK installed natively on Windows
$PdkCmd = Get-Command pdk -ErrorAction SilentlyContinue
if ($PdkCmd) {
    Write-Host "==> Puppet PDK found. Validating module manifests..." -ForegroundColor Green
    Push-Location (Join-Path $PuppetDir "modules\nestify")
    try {
        pdk validate --puppet-version 8.0
        exit $LASTEXITCODE
    } finally {
        Pop-Location
    }
}

Write-Host ""
Write-Host "No active Puppet validator runtime found." -ForegroundColor Red
Write-Host "Start Docker Desktop and re-run this script, OR install Puppet PDK:" -ForegroundColor Yellow
Write-Host "  choco install pdk -y"
exit 1
