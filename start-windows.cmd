@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if not errorlevel 1 (
  py -3 server.py %*
  goto :finished
)

where python >nul 2>nul
if not errorlevel 1 (
  python server.py %*
  goto :finished
)

echo.
echo Python 3 was not found.
echo Install Python 3.9 or newer from https://www.python.org/downloads/windows/
echo During installation, enable "Add python.exe to PATH".
echo.
pause
exit /b 1

:finished
set "EXIT_CODE=%ERRORLEVEL%"
if not "%EXIT_CODE%"=="0" (
  echo.
  echo The server stopped with error code %EXIT_CODE%.
)
pause
exit /b %EXIT_CODE%
