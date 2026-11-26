@echo off
title Launch CyberRecon Platform
echo ===================================================
echo Starting CyberRecon Backend and Frontend...
echo ===================================================
cd /d "%~dp0"
start "CyberRecon Backend" cmd /k "run_backend.bat"
timeout /t 2 /nobreak >nul
start "CyberRecon Frontend" cmd /k "run_frontend.bat"
echo.
echo Both services are starting in separate windows!
echo Once loaded, open your browser at: http://localhost:5173
echo.
pause
