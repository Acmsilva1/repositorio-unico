@echo off
setlocal
cd /d "%~dp0"
title Repositorio

rem Portas dedicadas do monorepo unificado (evita conflito com apps antigas em 3001/5190)
set "APP_NAME=Repositorio"
set "PORT=3010"
set "API_PORT=3010"
set "WEB_PORT=5192"

echo.
echo [Repositorio] Iniciando...
echo   Frontend: http://localhost:%WEB_PORT%
echo   API:      http://localhost:%API_PORT%
echo.
echo Se falhar por porta em uso, feche outros repositorios ou altere API_PORT/WEB_PORT neste .bat.
echo.

npm run dev
if errorlevel 1 pause
endlocal
