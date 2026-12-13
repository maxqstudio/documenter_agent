param(
  [string]$Name = "",
  [string]$Title = "",
  [string]$Hashtags = ""
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$EngineDir = Join-Path $Root "engine"

Write-Host "== documenter_agent setup ==" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js tidak ditemukan. Pasang Node.js 20+ terlebih dahulu."
}

Write-Host "Node: $(node -v)"
Push-Location $EngineDir
try {
  Write-Host "Memasang dependensi Remotion & engine..." -ForegroundColor Yellow
  & npm.cmd install
  if ($LASTEXITCODE -ne 0) { throw "npm install gagal." }
} finally {
  Pop-Location
}

if ($Name -ne "") {
  $initTitle = if ($Title -ne "") { $Title } else { "Kisah Nyata & Dokumenter" }
  Write-Host "Menginisialisasi proyek lokal: $Name" -ForegroundColor Yellow
  if ($Hashtags -ne "") {
    & node (Join-Path $EngineDir "doc_agent.mjs") init $Name $initTitle $Hashtags
  } else {
    & node (Join-Path $EngineDir "doc_agent.mjs") init $Name $initTitle
  }
}

Write-Host "Menjalankan pemeriksaan lingkungan (doctor)..." -ForegroundColor Yellow
& node (Join-Path $EngineDir "doc_agent.mjs") doctor
Write-Host "Selesai! Jalankan 'node engine/doc_agent.mjs help' atau panggil /documenter-agent di chat." -ForegroundColor Green
