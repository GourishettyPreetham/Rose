param([switch]$NoLaunch)
$ErrorActionPreference='Stop'
$roseRoot=[IO.Path]::GetFullPath($PSScriptRoot)
$app=[IO.Path]::GetFullPath((Join-Path $roseRoot 'desktop'))
$backup=[IO.Path]::GetFullPath((Join-Path $roseRoot 'rollback\performance-20261124-235836\desktop'))
if(-not $app.StartsWith($roseRoot+[IO.Path]::DirectorySeparatorChar) -or -not $backup.StartsWith($roseRoot+[IO.Path]::DirectorySeparatorChar)){throw 'Rollback paths are outside Rose.'}
if(-not(Test-Path -LiteralPath (Join-Path $backup 'server.mjs'))){throw 'Rollback copy missing.'}
$serverFile=Join-Path $app 'server.mjs'
$processes=Get-CimInstance Win32_Process -Filter "name='node.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($serverFile) }
foreach($process in $processes){Stop-Process -Id $process.ProcessId}
# Restore original entry points. New unused modules can remain; no state or keys are touched.
Get-ChildItem -LiteralPath $backup | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $app -Recurse -Force }
if(-not $NoLaunch){Start-Process 'C:\Program Files\nodejs\node.exe' -ArgumentList @($serverFile) -WorkingDirectory $app -WindowStyle Hidden}
Write-Output 'Rose interface restored. Reload its Edge tab. Conversations, keys and OpenClaw settings were preserved.'
