$root = [regex]::Escape((Split-Path $PSScriptRoot))

Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
  Where-Object { $_.CommandLine -match "$root\\(backend|frontend)\\.*(nodemon|vite)\.js" } |
  ForEach-Object { taskkill /PID $_.ProcessId /T /F }
