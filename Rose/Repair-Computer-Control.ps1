$ErrorActionPreference='Stop'
$plugin=Join-Path $PSScriptRoot '..\.runtime\node_modules\openclaw\dist\extensions\cua-computer\index.js'
$source=[IO.File]::ReadAllText($plugin)
if($source.Contains('tree_format: "elements", // Rose Windows compatibility')){
  $from='include_accessibility_tree: true,'+"`n"+"`t`t`t`t"+'include_screenshot: s.includeScreenshot ?? true,'
  $to='include_accessibility_tree: true,'+"`n"+"`t`t`t`t"+'include_screenshot: s.includeScreenshot ?? false,'
  $updated=$source.Replace($from,$to)
  if($updated -ne $source){[IO.File]::WriteAllText($plugin,$updated,(New-Object Text.UTF8Encoding($false)))}
  return
}
$needle=@'
const r = await callWindowTool(t, n, "get_window_state", {
				pid: e.pid,
				window_id: e.windowId,
'@
$replacement=@'
const r = await callWindowTool(t, n, "get_window_state", {
				pid: e.pid,
				window_id: e.windowId,
				tree_format: "elements", // Rose Windows compatibility
				include_accessibility_tree: true,
'@
$needle=$needle.Replace("`r`n","`n")
$replacement=$replacement.Replace("`r`n","`n")
if(-not$source.Contains($needle)){throw 'The OpenClaw computer adapter changed; review the compatibility fix before applying it.'}
$backup=$plugin+'.rose-original'
if(-not(Test-Path $backup)){[IO.File]::WriteAllText($backup,$source,(New-Object Text.UTF8Encoding($false)))}
[IO.File]::WriteAllText($plugin,$source.Replace($needle,$replacement),(New-Object Text.UTF8Encoding($false)))
Write-Output 'Patched Windows accessibility output for Rose.'
