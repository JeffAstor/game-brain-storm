@echo off
rem Compliance - start a local web server and open the game.
rem Needs Python 3 (https://www.python.org). Close this window to stop the server.
cd /d "%~dp0"
set PYCMD=python
where python >nul 2>nul
if errorlevel 1 set PYCMD=py
%PYCMD% --version >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Install Python 3 from python.org and try again.
  pause
  exit /b 1
)
echo Serving Compliance at http://localhost:8000  (close this window to stop)
rem open the browser after a short delay so the server is up first
start "" /min cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8000"
%PYCMD% -m http.server 8000
