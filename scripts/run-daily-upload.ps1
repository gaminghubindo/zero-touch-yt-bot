param(
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$LogDir = Join-Path $ProjectRoot "logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$LogFile = Join-Path $LogDir "daily-run.log"
$StdoutFile = Join-Path $LogDir "daily-run.stdout.tmp"
$StderrFile = Join-Path $LogDir "daily-run.stderr.tmp"

$Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$ModeLabel = if ($DryRun) { " (dry-run)" } else { "" }
Add-Content -Path $LogFile -Encoding UTF8 -Value "=== [$Timestamp] Starting scheduled YouTube Shorts run$ModeLabel ==="

try {
  $NodeCmd = (Get-Command node -ErrorAction Stop).Source
  Remove-Item -Path $StdoutFile, $StderrFile -Force -ErrorAction SilentlyContinue

  $NodeArgs = @("scripts/daily-pipeline.mjs")
  if ($DryRun) {
    $NodeArgs += "--dry-run"
  }

  # Use Start-Process stream redirection so PowerShell 5.1 never turns harmless
  # native stderr warnings (e.g. THREE.Clock deprecation) into terminating errors.
  $Proc = Start-Process -FilePath $NodeCmd `
    -ArgumentList $NodeArgs `
    -WorkingDirectory $ProjectRoot `
    -NoNewWindow -Wait -PassThru `
    -RedirectStandardOutput $StdoutFile `
    -RedirectStandardError $StderrFile

  if (Test-Path $StdoutFile) {
    $OutText = Get-Content -Path $StdoutFile -Raw -ErrorAction SilentlyContinue
    if ($OutText) {
      Add-Content -Path $LogFile -Encoding UTF8 -Value $OutText.TrimEnd()
    }
  }
  if (Test-Path $StderrFile) {
    $ErrText = Get-Content -Path $StderrFile -Raw -ErrorAction SilentlyContinue
    if ($ErrText) {
      Add-Content -Path $LogFile -Encoding UTF8 -Value "--- STDERR ---`r`n$($ErrText.TrimEnd())"
    }
  }

  if ($Proc.ExitCode -ne 0) {
    $ErrTs = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Add-Content -Path $LogFile -Encoding UTF8 -Value "=== [ERROR $ErrTs] Exit code: $($Proc.ExitCode) ==="
    exit $Proc.ExitCode
  }

  $DoneTs = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  Add-Content -Path $LogFile -Encoding UTF8 -Value "=== [DONE $DoneTs] Run completed successfully ==="
}
catch {
  $ExcTs = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  Add-Content -Path $LogFile -Encoding UTF8 -Value "=== [EXCEPTION $ExcTs] $($_.Exception.Message) ==="
  exit 1
}
finally {
  Remove-Item -Path $StdoutFile, $StderrFile -Force -ErrorAction SilentlyContinue
}
