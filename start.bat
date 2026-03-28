@echo off
echo Demarrage d'OptiView...

:: Arreter les anciens processus
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

:: Backend (nouvelle fenetre)
start "OptiView Backend" cmd /k "cd /d %~dp0backend && npm run dev"

:: Attendre que le backend soit pret
timeout /t 4 /nobreak >nul

:: Frontend (nouvelle fenetre)
start "OptiView Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo OptiView est en cours de demarrage...
echo Backend  -> http://localhost:5000
echo Frontend -> http://localhost:3000
echo.
echo Fermer les deux fenetres "OptiView Backend" et "OptiView Frontend" pour arreter.
pause
