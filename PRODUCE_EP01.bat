@echo off
setlocal
cd /d "%~dp0"
title Produksi Episode 01 - Hotel Yang Tak Pernah Berakhir
where node >nul 2>nul || (echo Node.js belum terpasang. Unduh versi LTS di https://nodejs.org lalu jalankan file ini lagi. & pause & exit /b 1)
echo Menyiapkan paket (sekali saja, butuh internet)...
call npm install --no-audit --no-fund || (echo npm install gagal. & pause & exit /b 1)
node production\produce.mjs %*
set RESULT=%ERRORLEVEL%
if "%RESULT%"=="0" (echo. & echo Video, subtitle ID/EN, dan laporan QC siap. & start "" "%~dp0output") else (echo. & echo Produksi GAGAL atau belum lolos QC. Tidak ada video FINAL. Baca pesan di atas dan laporan di folder output.)
pause
exit /b %RESULT%
