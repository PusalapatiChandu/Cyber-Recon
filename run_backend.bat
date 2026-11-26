@echo off
title CyberRecon Backend Server (Flask)
echo ===================================================
echo Starting CyberRecon Backend Server on port 5000...
echo ===================================================
cd /d "%~dp0"
call venv\Scripts\activate.bat
python backend\run.py
pause
