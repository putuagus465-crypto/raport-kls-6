@echo off
title Menjalankan Aplikasi Desktop - SDN 3 Loloan Timur
color 0b

echo ========================================================
echo   MENJALANKAN APLIKASI DESKTOP ELECTRON (LANGSUNG JALAN)
echo   Aplikasi Rapor SD Negeri 3 Loloan Timur
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0c
    echo [ERROR] Node.js belum terinstall di komputer Anda!
    echo Silakan unduh dan install Node.js di: https://nodejs.org/
    pause
    exit /b
)

echo [1/2] Memeriksa dependensi...
call npm install

echo [2/2] Membuka jendela aplikasi desktop Electron...
call npm run electron:dev

pause
