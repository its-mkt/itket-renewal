@echo off
cd /d "%~dp0"
echo http://localhost:7000/  (close this window to stop)
node _tools\serve.js --open
pause
