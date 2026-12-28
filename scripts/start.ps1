param([switch]$Open)

$root = Split-Path $PSScriptRoot
$logs = Join-Path $env:LOCALAPPDATA 'study-planner'
New-Item -ItemType Directory -Force $logs | Out-Null

$ports = @{ backend = 3001; frontend = 2400 }

function Test-Listening($port) {
  [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

foreach ($name in $ports.Keys) {
  if (Test-Listening $ports[$name]) { continue }

  $log = Join-Path $logs "$name.log"
  Start-Process cmd.exe -WindowStyle Hidden -WorkingDirectory (Join-Path $root $name) `
    -ArgumentList "/c npm run dev > `"$log`" 2>&1"
}

if (-not $Open) { return }

$deadline = (Get-Date).AddSeconds(60)
while ($ports.Values | Where-Object { -not (Test-Listening $_) }) {
  if ((Get-Date) -gt $deadline) {
    (New-Object -ComObject WScript.Shell).Popup("Der Study Planner konnte nicht gestartet werden. Logs: $logs", 0, 'Study Planner', 16) | Out-Null
    exit 1
  }
  Start-Sleep -Milliseconds 300
}

Start-Process "http://localhost:$($ports.frontend)"
