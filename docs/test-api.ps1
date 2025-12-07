# Test with clean text
Write-Host "`n=== Test 1: Clean Text Input ===" -ForegroundColor Cyan
$body1 = @{
    text = "Total: INR 1200 | Paid: 1000 | Due: 200"
} | ConvertTo-Json

$response1 = Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body1

Write-Host "Response:" -ForegroundColor Green
$response1 | ConvertTo-Json -Depth 10

# Test with OCR errors
Write-Host "`n=== Test 2: Text with OCR Errors ===" -ForegroundColor Cyan
$body2 = @{
    text = "T0tal: Rs l200 | Pald: 1OOO | Due: 2OO"
} | ConvertTo-Json

$response2 = Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body2

Write-Host "Response:" -ForegroundColor Green
$response2 | ConvertTo-Json -Depth 10

# Test with complex bill
Write-Host "`n=== Test 3: Complex Medical Bill ===" -ForegroundColor Cyan
$body3 = @{
    text = @"
Medical Bill

Patient: John Doe
Date: 2025-12-07

Consultation Fee: ₹500
Medicine: ₹300
Lab Tests: ₹200
Subtotal: ₹1000
GST (18%): ₹180
Grand Total: ₹1180

Amount Paid: ₹1180
Balance Due: ₹0
"@
} | ConvertTo-Json

$response3 = Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body3

Write-Host "Response:" -ForegroundColor Green
$response3 | ConvertTo-Json -Depth 10

# Test guardrail (no amounts)
Write-Host "`n=== Test 4: Guardrail - No Amounts ===" -ForegroundColor Cyan
$body4 = @{
    text = "This is a letter with no pricing information."
} | ConvertTo-Json

$response4 = Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body4

Write-Host "Response:" -ForegroundColor Green
$response4 | ConvertTo-Json -Depth 10

# Test USD currency
Write-Host "`n=== Test 5: USD Currency ===" -ForegroundColor Cyan
$body5 = @{
    text = "Total: $250.00 | Paid: $200.00 | Balance: $50.00"
} | ConvertTo-Json

$response5 = Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body5

Write-Host "Response:" -ForegroundColor Green
$response5 | ConvertTo-Json -Depth 10

Write-Host "`n=== All Tests Complete ===" -ForegroundColor Yellow
