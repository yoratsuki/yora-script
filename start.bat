@echo off
cd /d "%~dp0"
start "" "http://localhost:3459"
node server.js
pause
