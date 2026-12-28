param([switch]$CloseTab)

$root = [regex]::Escape((Split-Path $PSScriptRoot))

Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
  Where-Object { $_.CommandLine -match "$root\\(backend|frontend)\\.*(nodemon|vite)\.js" } |
  ForEach-Object { taskkill /PID $_.ProcessId /T /F }

if (-not $CloseTab) { return }

# Browsers do not let a page close its own tab. The page changes its title once the app has stopped,
# so Ctrl+W is only sent while exactly that tab is in front.
Add-Type -AssemblyName System.Windows.Forms
Add-Type -Namespace StudyPlanner -Name Window -MemberDefinition @'
[DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
[DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr window, System.Text.StringBuilder text, int length);
'@

$deadline = (Get-Date).AddSeconds(5)
while ((Get-Date) -lt $deadline) {
  $title = New-Object System.Text.StringBuilder 256
  [StudyPlanner.Window]::GetWindowText([StudyPlanner.Window]::GetForegroundWindow(), $title, 256) | Out-Null
  if ($title.ToString().StartsWith('Study Planner beendet')) {
    [System.Windows.Forms.SendKeys]::SendWait('^w')
    return
  }
  Start-Sleep -Milliseconds 100
}
