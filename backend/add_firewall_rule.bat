@echo off
REM Batch script to add Windows Firewall rule for Flask backend
REM This will prompt for Administrator privileges

echo Adding Windows Firewall rule for Flask backend...
echo.

REM Check if running as Administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ERROR: This script must be run as Administrator!
    echo Right-click this file and select "Run as Administrator"
    pause
    exit /b 1
)

REM Get Python executable path
where python >nul 2>&1
if %errorLevel% neq 0 (
    echo ERROR: Python not found in PATH
    pause
    exit /b 1
)

for /f "delims=" %%i in ('where python') do set PYTHON_PATH=%%i
echo Python path: %PYTHON_PATH%

REM Remove existing rule if it exists
netsh advfirewall firewall delete rule name="Flask Backend - Port 5000" >nul 2>&1

REM Add firewall rule
netsh advfirewall firewall add rule name="Flask Backend - Port 5000" dir=in action=allow protocol=TCP localport=5000 program="%PYTHON_PATH%" description="Allow Flask backend server on port 5000"

if %errorLevel% equ 0 (
    echo.
    echo SUCCESS: Firewall rule added successfully!
    echo Rule name: Flask Backend - Port 5000
    echo Port: 5000
    echo.
) else (
    echo.
    echo ERROR: Failed to add firewall rule
    echo.
    pause
    exit /b 1
)

echo Firewall rule configured. You can now run the backend server.
pause

