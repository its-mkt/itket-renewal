@echo off
cd /d "%~dp0"
echo http://localhost:7000/  (close this window to stop)
npx -y http-server . -p 7000 -c-1 -o /index.html
pause
