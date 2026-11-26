@echo off
title CyberRecon Frontend (React + Vite)
echo ===================================================
echo Starting CyberRecon Frontend on port 5173...
echo ===================================================
cd /d "%~dp0frontend"
set NODE_OPTIONS=--use-openssl-ca
npm run dev
pause
