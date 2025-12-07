# Quick Start Guide

## Installation in 5 Minutes

### 1. Install Tesseract OCR

**Windows (PowerShell as Admin):**
```powershell
# Using Chocolatey (recommended)
choco install tesseract

# Verify installation
tesseract --version
```

**macOS:**
```bash
brew install tesseract
tesseract --version
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install tesseract-ocr
tesseract --version
```

### 2. Install Node Dependencies

```bash
cd plum-ai-powered-service
npm install
```

### 3. Start the Service

```bash
npm run dev
```

You should see:
```
🚀 Amount Detection Service running on port 3000
📋 Health check: http://localhost:3000/health
🔍 Extract endpoint: http://localhost:3000/extract
```

## Quick Test

### Using PowerShell

```powershell
# Test with text input
$body = @{
    text = "Total: INR 1200 | Paid: 1000 | Due: 200"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body

$response | ConvertTo-Json -Depth 10
```

### Using curl (if installed)

```bash
curl -X POST http://localhost:3000/extract \
  -H "Content-Type: application/json" \
  -d "{\"text\":\"Total: INR 1200 | Paid: 1000 | Due: 200\"}"
```

### Expected Output

```json
{
  "currency": "INR",
  "amounts": [
    {
      "type": "total_bill",
      "value": 1200,
      "source": "text: 'Total: INR 1200 | Paid: 1000 | Due...'"
    },
    {
      "type": "paid",
      "value": 1000,
      "source": "text: 'Total: INR 1200 | Paid: 1000 | Due...'"
    },
    {
      "type": "due",
      "value": 200,
      "source": "text: 'Total: INR 1200 | Paid: 1000 | Due...'"
    }
  ],
  "status": "ok"
}
```

## Test with OCR Errors

```powershell
$body = @{
    text = "T0tal: Rs l200 | Pald: 1OOO | Due: 2OO"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body | ConvertTo-Json -Depth 10
```

The service will automatically normalize:
- `l200` → `1200`
- `1OOO` → `1000`
- `2OO` → `200`

## Run Tests

```bash
npm test
```

## Next Steps

- Read the full [README.md](README.md) for detailed API documentation
- Import `postman_collection.json` into Postman for easy testing
- Check `examples/` folder for sample inputs
- Review `tests/` folder to understand the test cases

## Troubleshooting

**Issue: "tesseract: command not found"**
- Make sure Tesseract is installed and in your PATH
- Restart your terminal after installation

**Issue: "Port 3000 already in use"**
- Change PORT in `.env` file to another port (e.g., 3001)

**Issue: Tests failing**
- Make sure all dependencies are installed: `npm install`
- Check that Node.js version is 16 or higher: `node --version`
