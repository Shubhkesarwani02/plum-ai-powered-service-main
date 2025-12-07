# 🚀 Getting Started Script

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  PLUM AI-Powered Amount Detection" -ForegroundColor Yellow
Write-Host "  Setup & Quick Start" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

# Check Node.js
Write-Host "1. Checking Node.js..." -ForegroundColor Green
try {
    $nodeVersion = node --version
    Write-Host "   ✓ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Node.js not found! Please install Node.js 18+" -ForegroundColor Red
    Write-Host "     Download from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check Tesseract
Write-Host "`n2. Checking Tesseract OCR..." -ForegroundColor Green
try {
    $tesseractVersion = tesseract --version 2>&1 | Select-String "tesseract" | Select-Object -First 1
    Write-Host "   ✓ Tesseract found: $tesseractVersion" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Tesseract not found!" -ForegroundColor Red
    Write-Host "     Install with: choco install tesseract" -ForegroundColor Yellow
    Write-Host "     Or download from: https://github.com/UB-Mannheim/tesseract/wiki" -ForegroundColor Yellow
    $continue = Read-Host "`n   Continue without Tesseract? (image upload will not work) [y/N]"
    if ($continue -ne 'y') {
        exit 1
    }
}

# Install dependencies
Write-Host "`n3. Installing dependencies..." -ForegroundColor Green
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ✗ npm install failed!" -ForegroundColor Red
    exit 1
}
Write-Host "   ✓ Dependencies installed" -ForegroundColor Green

# Create uploads directory
Write-Host "`n4. Creating uploads directory..." -ForegroundColor Green
if (-not (Test-Path uploads)) {
    New-Item -ItemType Directory -Path uploads | Out-Null
}
Write-Host "   ✓ Uploads directory ready" -ForegroundColor Green

# Run tests
Write-Host "`n5. Running tests..." -ForegroundColor Green
npm test
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ✗ Some tests failed!" -ForegroundColor Red
} else {
    Write-Host "   ✓ All tests passed!" -ForegroundColor Green
}

# Success message
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  ✓ Setup Complete!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Start the server: npm run dev" -ForegroundColor White
Write-Host "  2. Open Postman and import: postman_collection.json" -ForegroundColor White
Write-Host "  3. Test endpoint: http://localhost:3000/extract" -ForegroundColor White
Write-Host "`n  Or run the test script: .\test-api.ps1`n" -ForegroundColor White

Write-Host "Documentation:" -ForegroundColor Yellow
Write-Host "  • README.md - Full documentation" -ForegroundColor White
Write-Host "  • QUICKSTART.md - 5-minute guide" -ForegroundColor White
Write-Host "  • PROJECT_SUMMARY.md - Implementation summary" -ForegroundColor White

Write-Host "`n🎉 Happy coding!`n" -ForegroundColor Green

# Offer to start server
$start = Read-Host "Start development server now? [Y/n]"
if ($start -ne 'n') {
    Write-Host "`nStarting server..." -ForegroundColor Cyan
    npm run dev
}
