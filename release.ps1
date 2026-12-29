$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
& .\build.cmd
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
$dir = Join-Path $PSScriptRoot ("dist\"+[guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path "$dir\Music" -Force | Out-Null
Copy-Item -LiteralPath 'Olivier.exe','Start-Game.cmd' -Destination $dir
Copy-Item -LiteralPath 'README.md' -Destination "$dir\START-HERE.txt"
Set-Content -LiteralPath "$dir\Music\MP3.txt" -Value '01.mp3 ... 20.mp3 (max 30 MB each)' -Encoding ascii
Compress-Archive -Path "$dir\*" -DestinationPath "dist\Olivier-2027-Windows.zip" -Force

