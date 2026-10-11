@echo off
setlocal
set "NODEDIR=%LOCALAPPDATA%\nodejs"
if not exist "%NODEDIR%\npm.cmd" (
    echo.
    echo ERRORE: Node.js non trovato in %NODEDIR%
    echo.
    pause
    exit /b 1
)
set "PATH=%NODEDIR%;%PATH%"
cd /d "%~dp0"

if "%~1"=="" (
    set "CMD=dev"
) else (
    set "CMD=%~1"
)

echo ============================================
echo   Action Trainer - npm run %CMD%
echo ============================================
echo.
call npm run %CMD%
echo.
pause
