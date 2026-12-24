# Token ledger installer for DeepSeek Harness (Windows PowerShell 5.1+ / PowerShell 7+)
# Installs @local/token-ledger from GitHub into a DSH profile and enables its bundle.
#
# Usage:
#   irm https://github.com/EnFan4/dsh-token-ledger/releases/download/v1.23.0/install.ps1 | iex
#
# Optional environment overrides:
#   $env:DSH_PROFILE        target profile name (default: current DSH_PROFILE or "desktop")
#   $env:TOKEN_LEDGER_TAG   git tag to install (default: "v1.23.0")

$ErrorActionPreference = 'Stop'

$Repo = 'EnFan4/dsh-token-ledger'
$Bundle = '@local/token-ledger'
$Tag = if ($env:TOKEN_LEDGER_TAG) { $env:TOKEN_LEDGER_TAG } else { 'v1.23.0' }
$Spec = "github:$Repo#$Tag"
$Profile = if ($env:DSH_PROFILE) { $env:DSH_PROFILE } else { 'desktop' }

function Write-Info([string]$Message) { Write-Host "[token-ledger] $Message" -ForegroundColor Cyan }
function Write-Ok([string]$Message) { Write-Host "[token-ledger] $Message" -ForegroundColor Green }
function Stop-Install([string]$Message) { Write-Host "[token-ledger] ERROR: $Message" -ForegroundColor Red; exit 1 }

# ---------------------------------------------------------------- locate profile
$dshHome = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE '.dsh' }
$profileDir = Join-Path (Join-Path $dshHome 'profiles') $Profile
if ($env:DSH_PROFILE_DIR -and ((Split-Path $env:DSH_PROFILE_DIR -Leaf) -eq $Profile)) { $profileDir = $env:DSH_PROFILE_DIR }
$manifestPath = Join-Path $profileDir 'package.json'
if (-not (Test-Path -LiteralPath $manifestPath)) {
  $profilesRoot = Join-Path $dshHome 'profiles'
  $available = @(Get-ChildItem -LiteralPath $profilesRoot -Directory -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name)
  $hint = if ($available.Count -gt 0) { " Available profiles: " + ($available -join ', ') + ". Set `$env:DSH_PROFILE to one of them and run again." } else { " No profiles found under $profilesRoot. Start DeepSeek Harness once, then retry." }
  Stop-Install "Profile '$Profile' was not found ($manifestPath).$hint"
}
Write-Info "Target profile: $Profile ($profileDir)"

# ---------------------------------------------------------------- locate git
$gitCmd = Get-Command git -ErrorAction SilentlyContinue
if (-not $gitCmd) {
  foreach ($candidate in @("$env:ProgramFiles\Git\cmd", "${env:ProgramFiles(x86)}\Git\cmd", "$env:LOCALAPPDATA\Programs\Git\cmd")) {
    if ($candidate -and (Test-Path -LiteralPath (Join-Path $candidate 'git.exe'))) {
      $env:Path = "$candidate;$env:Path"
      $gitCmd = Get-Command git -ErrorAction SilentlyContinue
      if ($gitCmd) { break }
    }
  }
}
if (-not $gitCmd) {
  Stop-Install "Git was not found. Install Git for Windows first: winget install --id Git.Git -e --source winget   then reopen the terminal and run this again."
}
Write-Info ("Using " + ((& git --version) | Select-Object -First 1))

# ---------------------------------------------------------------- locate DSH bundled node + pnpm
$runtimeRoot = Join-Path $dshHome 'dsh-runtimes'
$pnpmCjs = $null
$nodeExe = $null
if (Test-Path -LiteralPath $runtimeRoot) {
  $found = Get-ChildItem -LiteralPath $runtimeRoot -Recurse -Depth 6 -File -Filter 'pnpm.cjs' -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -match '\\dependencies\\pnpm\\bin\\pnpm\.cjs$' } |
    Select-Object -First 1
  if ($found) {
    $pnpmCjs = $found.FullName
    $binDir = Split-Path -Parent $pnpmCjs        # ...\pnpm\bin
    $pnpmDir = Split-Path -Parent $binDir        # ...\pnpm
    $depsDir = Split-Path -Parent $pnpmDir       # ...\dependencies
    $nodeCandidate = Join-Path (Join-Path (Join-Path $depsDir 'node') 'bin') 'node.exe'
    if (Test-Path -LiteralPath $nodeCandidate) { $nodeExe = $nodeCandidate }
  }
}
if (-not $pnpmCjs -or -not $nodeExe) {
  Stop-Install "Could not find DeepSeek Harness's bundled pnpm/node under $runtimeRoot. Start DeepSeek Harness once so it provisions its runtime, then retry."
}

# Trust the OS certificate store so local HTTPS accelerators / corporate proxies work.
$nodeFlags = @()
& $nodeExe --use-system-ca -e "process.exit(0)" 2>$null
if ($LASTEXITCODE -eq 0) { $nodeFlags = @('--use-system-ca') }
Write-Info ("Using bundled Node " + (& $nodeExe --version) + " / pnpm " + (& $nodeExe @nodeFlags $pnpmCjs --version | Select-Object -Last 1))

# ---------------------------------------------------------------- already installed?
$manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$currentSpec = $null
if ($manifest.dependencies) {
  $depProp = $manifest.dependencies.PSObject.Properties[$Bundle]
  if ($depProp) { $currentSpec = $depProp.Value }
}
$bundles = @()
if ($manifest.dsh -and $manifest.dsh.profile -and $manifest.dsh.profile.bundles) { $bundles = @($manifest.dsh.profile.bundles) }
$installedDir = Join-Path $profileDir "node_modules\@local\token-ledger"
$hasFiles = Test-Path -LiteralPath (Join-Path $installedDir 'package.json')
if ($hasFiles -and ($currentSpec -eq $Spec) -and ($bundles -contains $Bundle)) {
  $installedVersion = (Get-Content -LiteralPath (Join-Path $installedDir 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json).version
  Write-Ok "Token ledger $installedVersion is already installed from GitHub ($Spec) and enabled in profile '$Profile'."
  Write-Ok "Open (or refresh) DeepSeek Harness - the sidebar shows 'Token ledger'."
  exit 0
}

# ---------------------------------------------------------------- backup
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupDir = Join-Path $env:TEMP "dsh-token-ledger-install-$stamp"
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
Copy-Item -LiteralPath $manifestPath -Destination (Join-Path $backupDir 'package.json') -Force
$lockPath = Join-Path $profileDir 'pnpm-lock.yaml'
if (Test-Path -LiteralPath $lockPath) { Copy-Item -LiteralPath $lockPath -Destination (Join-Path $backupDir 'pnpm-lock.yaml') -Force }
Write-Info "Backup saved to $backupDir"

# ---------------------------------------------------------------- install from GitHub
if ($currentSpec) { Write-Info "Replacing existing dependency: $Bundle = $currentSpec" }
$attempts = 3
$pnpmExit = 1
for ($attempt = 1; $attempt -le $attempts; $attempt++) {
  Write-Info "Installing $Bundle from $Spec (attempt $attempt of $attempts) ..."
  Push-Location -LiteralPath $profileDir
  try {
    & $nodeExe @nodeFlags $pnpmCjs add $Spec
    $pnpmExit = $LASTEXITCODE
  } finally {
    Pop-Location
  }
  if ($pnpmExit -eq 0) { break }
  if ($attempt -lt $attempts) {
    Write-Host "[token-ledger] Attempt $attempt failed (network or git resolve). Retrying in 4 seconds ..." -ForegroundColor Yellow
    Start-Sleep -Seconds 4
  }
}
if ($pnpmExit -ne 0) {
  Stop-Install "pnpm could not install $Spec (exit $pnpmExit) after $attempts attempts. Check the network / Git access above. Backup: $backupDir"
}

# ---------------------------------------------------------------- enable the bundle
$enableScript = @'
const fs = require('fs');
const file = process.argv[1];
const name = '@local/token-ledger';
const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!pkg.dsh) pkg.dsh = {};
if (!pkg.dsh.profile) pkg.dsh.profile = {};
if (!Array.isArray(pkg.dsh.profile.bundles)) pkg.dsh.profile.bundles = [];
if (!pkg.dsh.profile.bundles.includes(name)) pkg.dsh.profile.bundles.push(name);
fs.writeFileSync(file, JSON.stringify(pkg, null, 2) + '\n');
'@
& $nodeExe -e $enableScript $manifestPath
if ($LASTEXITCODE -ne 0) { Stop-Install "Installed the package but could not enable the bundle in $manifestPath. Backup: $backupDir" }

# ---------------------------------------------------------------- verify
$check = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$savedSpec = $null
if ($check.dependencies) {
  $p = $check.dependencies.PSObject.Properties[$Bundle]
  if ($p) { $savedSpec = $p.Value }
}
$enabled = @($check.dsh.profile.bundles) -contains $Bundle
$installedVersion = $null
if (Test-Path -LiteralPath (Join-Path $installedDir 'package.json')) {
  $installedVersion = (Get-Content -LiteralPath (Join-Path $installedDir 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json).version
}
if (-not $installedVersion -or -not $enabled) {
  Stop-Install "Verification failed (dependency: $savedSpec, enabled: $enabled, files: $installedDir). Backup: $backupDir"
}
Write-Ok "Token ledger $installedVersion installed from $savedSpec and enabled in profile '$Profile'."
Write-Ok "Open (or refresh) DeepSeek Harness - the sidebar shows 'Token ledger'. If it does not, restart Harness once."
Write-Info "If the Plugins page still shows an older failed install card, ignore or dismiss it; do not click retry/uninstall on it."
