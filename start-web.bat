@echo off
cd /d "%~dp0"
echo Dang khoi dong KOMA Studio tai http://127.0.0.1:5173/ ...
npm run dev -- --host 127.0.0.1 --port 5173
pause
