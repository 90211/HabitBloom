@echo off
cd /d "%~dp0"
where docker >nul 2>&1 || (echo Install and start Docker Desktop first. & pause & exit /b 1)
if not exist .env powershell -NoProfile -Command "Set-Content -Encoding ascii .env ('DB_PASSWORD=' + [guid]::NewGuid().ToString('N'))"
docker compose up -d --build
if errorlevel 1 (pause & exit /b 1)
echo Open http://localhost:3000 after the app starts.
start "" http://localhost:3000
pause
