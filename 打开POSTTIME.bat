@echo off
cd /d "%~dp0"
echo Building & starting POSTTIME (production)...
call npm run build
if errorlevel 1 (
  echo Build failed.
  pause
  exit /b 1
)
start "" cmd /c "npm run start"
timeout /t 3 /nobreak >nul
start "" "https://valid-lift-neo-major.trycloudflare.com/"
echo Opened public link. Local: http://127.0.0.1:3000/
echo Keep the cloudflared tunnel window running if you share the public URL.
pause
