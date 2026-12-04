@echo off
title VulnMart Web Security Lab (Node.js + MariaDB)
cd /d "%~dp0"

:: Pastikan Path Node.js terbaca walaupun terminal belum di-restart
set "PATH=%PATH%;C:\Program Files\nodejs"

echo ==============================================================
echo   SETUP ^& START VULNMART WEB SECURITY LAB
echo   Folder: %CD%
echo ==============================================================

if not exist "node_modules" (
    echo [1/2] Menginstal package Node.js ^(express, mysql2, ejs, dll^)...
    call "C:\Program Files\nodejs\npm.cmd" install
    if errorlevel 1 (
        echo.
        echo [ERROR] Gagal menjalankan npm install. Pastikan koneksi internet aktif.
        pause
        exit /b 1
    )
) else (
    echo [1/2] Folder node_modules sudah siap.
)

echo.
echo [2/2] Menyalakan server VulnMart di http://127.0.0.1:3000 ...
echo.
"C:\Program Files\nodejs\node.exe" server.js
pause
