# PE Ratio Analyzer - Quick Start Script
# Simple version without encoding issues

Write-Host ""
Write-Host "PE Ratio Analyzer - Quick Start" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Set project directory
$ProjectPath = "c:\Users\user\Desktop\個人專案\PE_Ratio_Analyzer"
Set-Location $ProjectPath

# Check Node.js
Write-Host "Checking environment..." -ForegroundColor Yellow
Write-Host "Node.js version: " -NoNewline
node --version
Write-Host "npm version: " -NoNewline
npm --version
Write-Host ""

# Check dependencies
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

# Ask user
Write-Host "Apply refactored code? [Y/N] (Default: Y)" -ForegroundColor Yellow
$apply = Read-Host "Choice"

if ($apply -eq "Y" -or $apply -eq "y" -or $apply -eq "") {
    Write-Host ""
    Write-Host "Applying refactored code..." -ForegroundColor Yellow
    
    # Backup original
    if (Test-Path "App.tsx") {
        $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
        Copy-Item "App.tsx" "App_backup_$timestamp.tsx"
        Write-Host "Backed up: App_backup_$timestamp.tsx" -ForegroundColor Green
    }
    
    # Apply refactored version
    if (Test-Path "App_refactored.tsx") {
        Copy-Item "App_refactored.tsx" "App.tsx" -Force
        Write-Host "Applied: App.tsx" -ForegroundColor Green
    }
    
    # Apply optimized components
    if (Test-Path "components\Dashboard\DashboardCard_optimized.tsx") {
        Copy-Item "components\Dashboard\DashboardCard_optimized.tsx" "components\Dashboard\DashboardCard.tsx" -Force
        Write-Host "Applied: DashboardCard.tsx" -ForegroundColor Green
    }
    
    if (Test-Path "components\PriceLevelGauge_optimized.tsx") {
        Copy-Item "components\PriceLevelGauge_optimized.tsx" "components\PriceLevelGauge.tsx" -Force
        Write-Host "Applied: PriceLevelGauge.tsx" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "Refactored code applied successfully!" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Starting development server..." -ForegroundColor Yellow
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Visit: http://localhost:5173/" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

# Start dev server
npm run dev
