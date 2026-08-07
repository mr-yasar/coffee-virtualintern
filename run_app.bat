@echo off
title Sathyabama Cafe - Smart Campus Coffee System
color 0A

echo.
echo =====================================================
echo    SATHYABAMA CAFE - MERN STACK STARTUP
echo    Smart Campus Coffee Management System
echo =====================================================
echo.

:: Kill any stale node processes on port 3001 or 5173
echo [1/3] Clearing any stale server processes...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":3001 "') do (
    taskkill /f /pid %%a >nul 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5173 "') do (
    taskkill /f /pid %%a >nul 2>nul
)
echo     Done.
echo.

:: Install dependencies if node_modules not present
if not exist "backend\node_modules" (
    echo [2/3] Installing backend dependencies...
    npm install --prefix backend
) else (
    echo [2/3] Backend dependencies already installed.
)

if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    npm install --prefix frontend
)
echo.

:: Start Backend Server
echo [3/3] Starting Backend Server on port 3001...
start "Sathyabama Cafe - Backend (port 3001)" cmd /k "cd /d %~dp0 && npm run dev-backend"
echo     Backend window opened.
echo.

:: Wait for backend to initialize
timeout /t 4 >nul

:: Start Frontend Server
echo Starting Frontend Server on port 5173...
start "Sathyabama Cafe - Frontend (port 5173)" cmd /k "cd /d %~dp0 && npm run dev-frontend"
echo     Frontend window opened.
echo.

:: Wait for frontend to initialize then open browser
timeout /t 5 >nul
echo Opening browser at http://localhost:5173 ...
start "" http://localhost:5173

echo.
echo =====================================================
echo   APP IS RUNNING!
echo   Frontend -> http://localhost:5173
echo   Backend  -> http://localhost:3001/api/status
echo   (MongoDB not required - running in Demo mode)
echo =====================================================
echo.
pause
