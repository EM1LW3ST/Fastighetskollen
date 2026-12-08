@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Installerar Fastighetskollen (kraver internet, tar nagra minuter)...
call npm install
echo.
echo Klart! Starta appen med 2-Starta.bat
pause
