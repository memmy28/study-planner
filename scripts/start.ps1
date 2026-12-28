$root = Split-Path $PSScriptRoot
$logs = Join-Path $env:LOCALAPPDATA 'study-planner'
New-Item -ItemType Directory -Force $logs | Out-Null

$ports = @{ backend = 3001; frontend = 2400 }

foreach ($name in $ports.Keys) {
  if (Get-NetTCPConnection -State Listen -LocalPort $ports[$name] -ErrorAction SilentlyContinue) { continue }

  $log = Join-Path $logs "$name.log"
  Start-Process cmd.exe -WindowStyle Hidden -WorkingDirectory (Join-Path $root $name) `
    -ArgumentList "/c npm run dev > `"$log`" 2>&1"
}
