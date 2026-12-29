@echo off
cd /d "%~dp0"
if not exist Olivier.exe call build.cmd
if not exist Olivier.exe goto fail
Olivier.exe
:fail
pause
