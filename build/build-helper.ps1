$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
    throw "csc.exe not found: $csc"
}

$source = Join-Path $root 'build\win-blur-helper.cs'
$output = Join-Path $root 'vendor\win-blur-helper.exe'
New-Item -ItemType Directory -Force (Split-Path -Parent $output) | Out-Null

& $csc /nologo /target:winexe /optimize+ /out:"$output" $source
if ($LASTEXITCODE -ne 0) {
    throw "csc exited with code $LASTEXITCODE"
}

Write-Host "Built: vendor\win-blur-helper.exe"
