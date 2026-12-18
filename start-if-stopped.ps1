$env:PATH = "$env:LOCALAPPDATA\Programs\nodejs;" + $env:PATH
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$listening = Get-NetTCPConnection -LocalPort 8443 -State Listen -ErrorAction SilentlyContinue
if ($listening) { exit 0 }
$pnpm = Join-Path $env:LOCALAPPDATA "Programs\nodejs\pnpm.cmd"
Start-Process -FilePath $pnpm -ArgumentList "dev" -WorkingDirectory $root -WindowStyle Hidden
