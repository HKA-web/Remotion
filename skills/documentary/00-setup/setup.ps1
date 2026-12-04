# Documentary Videos Studio - Windows PowerShell one-command setup
# Run from the pack root:  powershell -ExecutionPolicy Bypass -File 00-setup/setup.ps1
$ErrorActionPreference = "Stop"
$S = Split-Path -Parent $MyInvocation.MyCommand.Path
$ROOT = Split-Path -Parent $S
$E = Join-Path $S "engine"
Set-Location $ROOT

function Say($msg) { Write-Host "`n== $msg" -ForegroundColor Cyan }
$fail = 0

Say "1/7 system tools"
foreach ($cmd in @("node", "npm", "python")) {
    if (Get-Command $cmd -ErrorAction SilentlyContinue) {
        Write-Host "ok $cmd"
    } else {
        Write-Host "MISSING $cmd" -ForegroundColor Red
        $fail = 1
    }
}
$nodeMajor = [int]((node -v).TrimStart('v').Split('.')[0])
if ($nodeMajor -lt 18) {
    Write-Host "Node >= 18 required (found $nodeMajor)" -ForegroundColor Red
    $fail = 1
}

Say "2/7 python libs (numpy, pillow, faster-whisper)"
python -c "import numpy, PIL" 2>$null
if ($LASTEXITCODE -ne 0) { python -m pip install -q numpy pillow }
python -c "import faster_whisper" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "WARN faster_whisper not found -> installing..." -ForegroundColor Yellow
    python -m pip install -q faster-whisper
}
python -c "import numpy, PIL; print('ok numpy/pillow')"

Say "3/7 engine (Remotion, pinned versions)"
Push-Location $E
npm install --no-audit --no-fund --loglevel=error
if ($LASTEXITCODE -ne 0) { $fail = 1 }
Pop-Location

Say "4/7 textures + SFX library (procedural, no downloads)"
python "$S/tools/make_textures.py" "$E/public" --seed 3
python "$S/tools/make_sfx_dossier.py" "$E/public/sfx" | Select-Object -Last 1

Say "5/7 environment report"
$ffInfo = python "$S/tools/ffmpeg_util.py"
$cpuCount = [Environment]::ProcessorCount
$envLines = @(
    "# ENV-REPORT",
    "os=Windows",
    "cpus=$cpuCount",
    "node=$(node -v)",
    "python=$(python --version)"
) + $ffInfo
Set-Content -Path (Join-Path $ROOT "ENV-REPORT.md") -Value $envLines -Encoding UTF8
$envLines | ForEach-Object { Write-Host $_ }

Say "6/7 historical basemap smoke test (optional)"
try {
    python "$S/tools/fetch_basemap.py" 1938 "$ROOT/01-assets/maps"
} catch {
    Write-Host "WARN basemap host unreachable -> maps will be drawn schematically or from user-supplied map images" -ForegroundColor Yellow
}

Say "7/7 self-test (typecheck, still, 2-second render, speed)"
New-Item -ItemType Directory -Force -Path "$ROOT/99-exports" | Out-Null
Push-Location $E
npx tsc -p .
if ($LASTEXITCODE -ne 0) { $fail = 1 }
npx remotion still SelfTest "$ROOT/99-exports/selftest.jpg" --frame=90 --log=error --overwrite
if ($LASTEXITCODE -eq 0) { Write-Host "still -> 99-exports/selftest.jpg" } else { $fail = 1 }

$t0 = Get-Date
$conc = [Math]::Max(1, [Math]::Min(6, $cpuCount))
npx remotion render SelfTest "$ROOT/99-exports/selftest.mp4" --frames=0-59 --concurrency=$conc --log=error --overwrite
if ($LASTEXITCODE -ne 0) { $fail = 1 }
$elapsed = ((Get-Date) - $t0).TotalSeconds
$spf = [Math]::Round($elapsed / 60.0, 3)
$est10Min = [Math]::Round($spf * 18000 / 60.0)
Write-Host "render speed ~${spf}s/frame (includes bundling) -> 10-min video ~ $est10Min min"
Add-Content -Path (Join-Path $ROOT "ENV-REPORT.md") -Value "render_s_per_frame=$spf"
Pop-Location

if ($fail -eq 0) {
    Set-Content -Path "$ROOT/00-setup/SETUP-OK" -Value "SETUP OK" -Encoding UTF8
    Write-Host "SETUP OK" -ForegroundColor Green
} else {
    Write-Host "SETUP FINISHED WITH ERRORS (see above)" -ForegroundColor Red
    exit 1
}
