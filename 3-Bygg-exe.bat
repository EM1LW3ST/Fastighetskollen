@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Bygger .exe-filerna, tar nagra minuter...
call npm run bygg
echo.
echo Klart! Dina exe-filer ligger i mappen dist
explorer dist
pause
