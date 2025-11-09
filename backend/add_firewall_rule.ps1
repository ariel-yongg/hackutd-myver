# PowerShell script to add Windows Firewall rule for Flask backend
# Run this as Administrator

Write-Host "Adding Windows Firewall rule for Flask backend..." -ForegroundColor Yellow

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    exit 1
}

# Get Python executable path
$pythonPath = (Get-Command python).Source
if (-not $pythonPath) {
    Write-Host "ERROR: Python not found in PATH" -ForegroundColor Red
    exit 1
}

Write-Host "Python path: $pythonPath" -ForegroundColor Green

# Remove existing rule if it exists
$ruleName = "Flask Backend - Port 5000"
$existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
if ($existingRule) {
    Write-Host "Removing existing rule..." -ForegroundColor Yellow
    Remove-NetFirewallRule -DisplayName $ruleName
}

# Add firewall rule for Python
try {
    New-NetFirewallRule -DisplayName $ruleName `
        -Direction Inbound `
        -LocalPort 5000 `
        -Protocol TCP `
        -Action Allow `
        -Program $pythonPath `
        -Description "Allow Flask backend server on port 5000" | Out-Null
    
    Write-Host "✓ Firewall rule added successfully!" -ForegroundColor Green
    Write-Host "Rule name: $ruleName" -ForegroundColor Cyan
    Write-Host "Port: 5000" -ForegroundColor Cyan
    Write-Host "Program: $pythonPath" -ForegroundColor Cyan
} catch {
    Write-Host "ERROR: Failed to add firewall rule" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host "`nFirewall rule configured. You can now run the backend server." -ForegroundColor Green

