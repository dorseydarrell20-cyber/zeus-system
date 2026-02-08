@echo off
REM =============================================================================
REM LAUNCHER: All Local Software
REM =============================================================================
REM Starts all local servers and services simultaneously
REM =============================================================================

echo =============================================================================
echo 🚀 Starting All Local Software
echo =============================================================================

REM Set working directory
cd /d "%~dp0"

REM Launch Mission Control Server (Port 3000)
echo.
echo 📋 Starting Mission Control (http://localhost:3000)...
start "Mission Control" cmd /c "cd C:\Users\Zeus2\clawd\mission-control && node server.js"

REM Launch Signal Inbox Server (Port 3001)
echo.
echo 📬 Starting Signal Inbox (http://localhost:3001)...
start "Signal Inbox" cmd /c "cd C:\Users\Zeus2\clawd\signal-inbox && node server.js"

REM Give servers a moment to initialize
timeout /t 3 /nobreak >nul

echo.
echo =============================================================================
echo ✅ All servers started!
echo =============================================================================
echo.
echo 📋 Mission Control: http://localhost:3000
echo    - Task Board: index.html
echo    - Briefs Portal: index-briefs.html
echo    - Briefs Archive: briefs-archive.html
echo.
echo 📬 Signal Inbox: http://localhost:3001
echo    - Inbox: index.html
echo    - Archive: archive.html
echo.
echo 💡 To stop all servers, close the command windows or use Task Manager
echo =============================================================================

