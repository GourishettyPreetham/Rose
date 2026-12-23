param([Parameter(Mandatory=$true)][string]$Url)
$ErrorActionPreference='Stop'
$uri=[Uri]$Url
if($uri.Scheme -notin @('http','https')){throw 'Only HTTP and HTTPS websites are supported.'}
$edge=Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'
if(-not(Test-Path $edge)){throw 'Microsoft Edge was not found.'}
Start-Process -FilePath $edge -ArgumentList @('--new-tab',$uri.AbsoluteUri)
Write-Output ('Opened a new tab in your existing Microsoft Edge: '+$uri.AbsoluteUri)
