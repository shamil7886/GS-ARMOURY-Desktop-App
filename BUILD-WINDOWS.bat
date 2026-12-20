@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo       GS ARMOURY - Windows Setup Builder
echo ============================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed. Install Node.js 22 LTS x64 first.
  pause
  exit /b 1
)
node -v
echo.
echo Installing build dependencies. Internet connection is required for first build...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo ERROR: npm install failed. Check internet connection and try again.
  pause
  exit /b 1
)
echo.
echo Building GS ARMOURY Windows x64 installer...
call npm run dist:win
if errorlevel 1 (
  echo ERROR: Installer build failed.
  pause
  exit /b 1
)
echo.
echo SUCCESS. Look inside the release folder for GS-ARMOURY-Setup-1.1.0-x64.exe
pause
