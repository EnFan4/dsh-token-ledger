# Token ledger installer for DeepSeek Harness (Windows PowerShell 5.1+ / PowerShell 7+)
# Installs the @enfan/dsh-token-ledger package from npm into a DSH profile and enables its bundle.
#
# Usage:
#   irm https://github.com/EnFan4/dsh-token-ledger/releases/download/v1.25.6/install.ps1 | iex
#
# Optional environment overrides:
#   $env:DSH_PROFILE          target profile name (default: current DSH_PROFILE or "desktop")
#   $env:TOKEN_LEDGER_VERSION version to install (default: "1.25.6")

$ErrorActionPreference = 'Stop'

$Package = '@enfan/dsh-token-ledger'
$Bundle = $Package
$LegacyBundle = '@local/token-ledger'
$TargetVersion = if ($env:TOKEN_LEDGER_VERSION) { $env:TOKEN_LEDGER_VERSION.TrimStart('v') } else { '1.25.6' }
$Spec = "$Package@$TargetVersion"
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

# ---------------------------------------------------------------- inspect current state
$manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$currentSpec = $null
$legacySpec = $null
if ($manifest.dependencies) {
  $depProp = $manifest.dependencies.PSObject.Properties[$Bundle]
  if ($depProp) { $currentSpec = $depProp.Value }
  $legacyProp = $manifest.dependencies.PSObject.Properties[$LegacyBundle]
  if ($legacyProp) { $legacySpec = $legacyProp.Value }
}
$bundles = @()
if ($manifest.dsh -and $manifest.dsh.profile -and $manifest.dsh.profile.bundles) { $bundles = @($manifest.dsh.profile.bundles) }
$installedDir = Join-Path $profileDir ('node_modules\' + ($Package -replace '/', '\'))
$packageJsonPath = Join-Path $installedDir 'package.json'
$hasFiles = Test-Path -LiteralPath $packageJsonPath
$installedVersion = $null
if ($hasFiles) { $installedVersion = (Get-Content -LiteralPath $packageJsonPath -Raw -Encoding UTF8 | ConvertFrom-Json).version }
$isRegistrySpec = $currentSpec -and ($currentSpec -notmatch '^(github:|link:|file:|https?:|git\+)')
$hasLegacy = [bool]$legacySpec -or ($bundles -contains $LegacyBundle)
if ($hasFiles -and ($installedVersion -eq $TargetVersion) -and $isRegistrySpec -and ($bundles -contains $Bundle) -and (-not $hasLegacy)) {
  Write-Ok "Token ledger $installedVersion is already installed from npm ($currentSpec) and enabled in profile '$Profile'."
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

# ---------------------------------------------------------------- remove legacy package (old GitHub name)
if ($hasLegacy) {
  if ($legacySpec) { Write-Info "Removing legacy dependency: $LegacyBundle = $legacySpec ..." } else { Write-Info "Removing legacy bundle entry: $LegacyBundle ..." }
  if ($legacySpec) {
    Push-Location -LiteralPath $profileDir
    $removeExit = 0
    try {
      & $nodeExe @nodeFlags $pnpmCjs remove $LegacyBundle
      $removeExit = $LASTEXITCODE
    } finally {
      Pop-Location
    }
    if ($removeExit -ne 0) { Stop-Install "Could not remove legacy package $LegacyBundle (exit $removeExit). Backup: $backupDir" }
  }
}

# ---------------------------------------------------------------- install from npm
$attempts = 3
$pnpmExit = 1
for ($attempt = 1; $attempt -le $attempts; $attempt++) {
  Write-Info "Installing $Spec from npm (attempt $attempt of $attempts) ..."
  Push-Location -LiteralPath $profileDir
  try {
    & $nodeExe @nodeFlags $pnpmCjs add $Spec
    $pnpmExit = $LASTEXITCODE
  } finally {
    Pop-Location
  }
  if ($pnpmExit -eq 0) { break }
  if ($attempt -lt $attempts) {
    Write-Host "[token-ledger] Attempt $attempt failed (network error). Retrying in 4 seconds ..." -ForegroundColor Yellow
    Start-Sleep -Seconds 4
  }
}
if ($pnpmExit -ne 0) {
  Stop-Install "pnpm could not install $Spec (exit $pnpmExit) after $attempts attempts. Check the network / npm registry access above. Backup: $backupDir"
}

# ---------------------------------------------------------------- enable the bundle
$enableScript = @'
const fs = require('fs');
const file = process.argv[1];
const name = process.argv[2];
const legacy = process.argv[3];
const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!pkg.dsh) pkg.dsh = {};
if (!pkg.dsh.profile) pkg.dsh.profile = {};
if (!Array.isArray(pkg.dsh.profile.bundles)) pkg.dsh.profile.bundles = [];
pkg.dsh.profile.bundles = pkg.dsh.profile.bundles.filter(item => item !== legacy);
if (!pkg.dsh.profile.bundles.includes(name)) pkg.dsh.profile.bundles.push(name);
fs.writeFileSync(file, JSON.stringify(pkg, null, 2) + '\n');
'@
& $nodeExe -e $enableScript $manifestPath $Bundle $LegacyBundle
if ($LASTEXITCODE -ne 0) { Stop-Install "Installed the package but could not enable the bundle in $manifestPath. Backup: $backupDir" }

# ---------------------------------------------------------------- verify
$check = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$savedSpec = $null
if ($check.dependencies) {
  $p = $check.dependencies.PSObject.Properties[$Bundle]
  if ($p) { $savedSpec = $p.Value }
}
$checkBundles = @($check.dsh.profile.bundles)
$enabled = ($checkBundles -contains $Bundle) -and (-not ($checkBundles -contains $LegacyBundle))
$installedVersion = $null
if (Test-Path -LiteralPath $packageJsonPath) {
  $installedVersion = (Get-Content -LiteralPath $packageJsonPath -Raw -Encoding UTF8 | ConvertFrom-Json).version
}
if (-not $installedVersion -or ($installedVersion -ne $TargetVersion) -or -not $enabled -or -not $savedSpec) {
  Stop-Install "Verification failed (dependency: $savedSpec, installed: $installedVersion, enabled: $enabled, files: $installedDir). Backup: $backupDir"
}
Write-Ok "Token ledger $installedVersion installed from npm ($savedSpec) and enabled in profile '$Profile'."
Write-Ok "Open (or refresh) DeepSeek Harness - the sidebar shows 'Token ledger'. If it does not, restart Harness once."
Write-Info "If the Plugins page still shows an older failed install card, ignore or dismiss it; do not click retry/uninstall on it."
