@echo off
title Pembuat Program EXE - Aplikasi Rapor SD - gurumerangkum.com
color 0b

echo ========================================================
echo   PEMBUAT PROGRAM .EXE OTOMATIS (WINDOWS)
echo   Aplikasi Rapor SD - gurumerangkum.com
echo   Website: gurumerangkum.com ^| Dev: Susilo Fitri Yatmoko
echo ========================================================
echo Target Berkas Output:
echo   1. Installer: Aplikasi Rapor SD - gurumerangkum.com-Setup-1.0.0.exe
echo   2. Portable : Aplikasi Rapor SD - gurumerangkum.com 1.0.0.exe
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0c
    echo [ERROR] Node.js belum terinstall di komputer Anda!
    echo Silakan unduh dan install Node.js terlebih dahulu di: https://nodejs.org/
    echo Setelah menginstall Node.js, jalankan kembali file ini.
    echo.
    pause
    exit /b
)

echo [1/2] Memeriksa & Menginstall dependensi...
call npm install
if %errorlevel% neq 0 (
    echo [GAGAL] Terjadi kesalahan saat menginstall dependensi.
    pause
    exit /b
)

echo.
echo [2/2] Membangun program Desktop .EXE (Installer & Portable)...
call npm run electron:build
if %errorlevel% neq 0 (
    echo.
    echo [GAGAL] Terjadi kesalahan saat mem-build file .EXE.
    pause
    exit /b
)

echo.
echo ========================================================
echo  SELESAI! Program .EXE berhasil dibuat.
echo  File aplikasi tersimpan di dalam folder "release"
echo ========================================================
echo.
echo Membuka folder "release"...
if exist release (
    explorer release
)
pause
