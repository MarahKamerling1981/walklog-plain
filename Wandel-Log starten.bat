@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    msg * "Node.js is niet gevonden. Installeer Node.js en probeer het opnieuw."
    exit /b 1
)

start "" wscript.exe "%~dp0start-wandel-log.vbs"
