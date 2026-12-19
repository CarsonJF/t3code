<#
.SYNOPSIS
  Installs or updates Carson's custom T3 frontend for the T3 Code desktop installed on this PC.

.DESCRIPTION
  Reads the installed desktop's version, downloads the matching build from the
  CarsonJF/t3code release "stock-frontend-v<version>", checks its SHA-256 and copies it into
  %USERPROFILE%\.t3\custom-frontend\current, writing index.html last so the desktop reloads once.
  When no build exists for that version yet, the current one is kept.

  Point the desktop at the folder once: View > Use Custom Frontend..., paste the folder path,
  Trust and Use. View > Restore Bundled Frontend switches back.

.PARAMETER Register
  Also registers a scheduled task that runs this script at logon and every hour.

.PARAMETER Unregister
  Removes that scheduled task.
#>
[CmdletBinding()]
param(
  [switch]$Register,
  [switch]$Unregister,
  [string]$Version
)

$ErrorActionPreference = 'Stop'
$Repo = 'CarsonJF/t3code'
$Root = Join-Path $env:USERPROFILE '.t3\custom-frontend'
$Current = Join-Path $Root 'current'
$TaskName = 'T3 Custom Frontend Update'

if ($Unregister) {
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
  Write-Output "Removed the '$TaskName' task."
  return
}

if ($Register) {
  $script = Join-Path $Root 'install-frontend.ps1'
  New-Item -ItemType Directory -Force -Path $Root | Out-Null
  if ($PSCommandPath -ne $script) { Copy-Item -Force $PSCommandPath $script }
  $action = New-ScheduledTaskAction -Execute 'powershell.exe' `
    -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`""
  $triggers = @(
    (New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME),
    (New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Hours 1))
  )
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopIfGoingOnBatteries -AllowStartIfOnBatteries
  Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $triggers -Settings $settings -Force | Out-Null
  Write-Output "Registered '$TaskName' (at logon and hourly)."
}

function Get-DesktopVersion {
  $candidates = @(
    (Join-Path $env:LOCALAPPDATA 'Programs\t3code\resources\app.asar'),
    (Join-Path $env:LOCALAPPDATA 'Programs\T3 Code\resources\app.asar')
  )
  foreach ($asar in $candidates) {
    if (-not (Test-Path $asar)) { continue }
    # The asar keeps package.json as plain text near its start.
    $stream = [IO.File]::OpenRead($asar)
    try {
      $buffer = New-Object byte[] ([Math]::Min($stream.Length, 64MB))
      [void]$stream.Read($buffer, 0, $buffer.Length)
    } finally { $stream.Dispose() }
    $text = [Text.Encoding]::ASCII.GetString($buffer)
    $match = [regex]::Match($text, '"version":\s*"(\d+\.\d+\.\d+-(?:nightly|preview)\.\d{8}\.\d+)"')
    if ($match.Success) { return $match.Groups[1].Value }
  }
  throw 'Could not find an installed T3 Code nightly desktop.'
}

if (-not $Version) { $Version = Get-DesktopVersion }
$tag = "stock-frontend-v$Version"
$zipName = "t3-frontend-$Version.zip"
$base = "https://github.com/$Repo/releases/download/$tag"
$versionFile = Join-Path $Current '.version'

if ((Test-Path $versionFile) -and ((Get-Content -Raw $versionFile).Trim() -eq $Version) -and -not $Register) {
  Write-Output "Frontend $Version is already installed."
  return
}

$work = Join-Path $Root "download-$Version"
Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $work | Out-Null
try {
  $zip = Join-Path $work $zipName
  $sums = Join-Path $work 'SHA256SUMS'
  try {
    Invoke-WebRequest -UseBasicParsing -Uri "$base/$zipName" -OutFile $zip
    Invoke-WebRequest -UseBasicParsing -Uri "$base/SHA256SUMS" -OutFile $sums
  } catch {
    Write-Output "No frontend build for $Version yet; keeping the current one."
    return
  }
  $expected = (Get-Content $sums | Where-Object { $_ -match [regex]::Escape($zipName) } | Select-Object -First 1) -split '\s+' | Select-Object -First 1
  $actual = (Get-FileHash -Algorithm SHA256 $zip).Hash.ToLowerInvariant()
  if (-not $expected -or $expected.ToLowerInvariant() -ne $actual) { throw "Checksum mismatch for $zipName." }

  $unpacked = Join-Path $work 'dist'
  Expand-Archive -Path $zip -DestinationPath $unpacked -Force
  if (-not (Test-Path (Join-Path $unpacked 'index.html'))) { throw "$zipName has no index.html." }

  New-Item -ItemType Directory -Force -Path $Current | Out-Null
  # Assets first, index.html last: the desktop reloads when index.html changes.
  Get-ChildItem -Path $unpacked -Recurse -File | Where-Object { $_.FullName -ne (Join-Path $unpacked 'index.html') } | ForEach-Object {
    $target = Join-Path $Current $_.FullName.Substring($unpacked.Length + 1)
    New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
    Copy-Item -Force $_.FullName $target
  }
  Copy-Item -Force (Join-Path $unpacked 'index.html') (Join-Path $Current 'index.html')
  Set-Content -NoNewline -Path $versionFile -Value $Version

  # Old hashed assets stay a day, for a window that has not reloaded yet.
  $keep = @{}
  Get-ChildItem -Path $unpacked -Recurse -File | ForEach-Object { $keep[$_.FullName.Substring($unpacked.Length + 1)] = $true }
  Get-ChildItem -Path $Current -Recurse -File | Where-Object {
    $relative = $_.FullName.Substring($Current.Length + 1)
    $relative -ne '.version' -and -not $keep.ContainsKey($relative) -and $_.LastWriteTime -lt (Get-Date).AddDays(-1)
  } | Remove-Item -Force

  Write-Output "Installed frontend $Version in $Current"
} finally {
  Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
}
