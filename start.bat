@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py scripts\start-local.py
  goto :eof
)
where python >nul 2>nul
if %errorlevel%==0 (
  python scripts\start-local.py
  goto :eof
)
echo Python 3 не найден. Установите Python с https://www.python.org/downloads/
pause
