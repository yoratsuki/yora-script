@echo off
cd /d "%~dp0"
set "CSC=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe"

if not exist "%CSC%" (
  echo Compiler .NET bawaan Windows tidak ditemukan.
  pause
  exit /b 1
)

powershell -NoProfile -Command "try { Invoke-WebRequest -Method Post -Uri http://127.0.0.1:3459/api/shutdown -TimeoutSec 1 | Out-Null } catch {}" >nul 2>&1
echo Membuat YoraScript.exe dengan ikon resmi...
"%CSC%" /nologo /target:winexe /optimize /win32icon:"yora-script.ico" /out:"YoraScript.exe" "YoraScriptLauncher.cs"

if errorlevel 1 (
  echo Gagal membuat YoraScript.exe.
  pause
  exit /b 1
)

reg add "HKCU\Software\Classes\Applications\YoraScript.exe\shell\open\command" /ve /t REG_SZ /d "\"%~dp0YoraScript.exe\" \"%%1\"" /f >nul
reg add "HKCU\Software\Classes\Applications\YoraScript.exe" /v "FriendlyAppName" /t REG_SZ /d "Yora Script" /f >nul
reg add "HKCU\Software\Classes\Applications\YoraScript.exe\DefaultIcon" /ve /t REG_SZ /d "C:\Windows\System32\imageres.dll,-102" /f >nul

echo.
echo ====================================================
echo BERHASIL! YoraScript.exe sudah dibuat!
echo.
echo Cara jadikan default untuk .txt (atau .log/.srt/.ini):
echo 1. Klik kanan file .txt ^> Open with ^> Choose another app
echo 2. Pilih "Yora Script" (atau Choose an app on your PC ^> pilih YoraScript.exe)
echo 3. Klik tombol "Always"
echo ====================================================
echo.
pause
