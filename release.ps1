$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
& .\build.cmd
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
$dir = Join-Path $PSScriptRoot ("dist\"+[guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $dir -Force | Out-Null
Copy-Item -LiteralPath 'Olivier.exe','Start-Game.cmd' -Destination $dir
Copy-Item -LiteralPath 'README.md' -Destination "$dir\START-HERE.txt"
Compress-Archive -Path "$dir\*" -DestinationPath "dist\Olivier-2027-Windows.zip" -Force
