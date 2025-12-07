# 🧾 AI-Powered Amount Detection in Medical Documents

A backend Node.js service that extracts financial amounts from medical bills and receipts using OCR, intelligent normalization, and context-based classification.

## 📋 Problem Statement

This service addresses the challenge of automatically extracting and categorizing financial amounts from medical documents (typed or scanned). It handles:

- **OCR Processing** - Extracts text from image inputs
- **Token Extraction** - Identifies numeric values
- **Smart Normalization** - Corrects common OCR errors (l→1, O→0, etc.)
- **Context Classification** - Labels amounts (total, paid, due, tax, discount)
- **Structured Output** - Returns JSON with provenance and confidence scores
- **Guardrails** - Handles edge cases when amounts cannot be reliably extracted

## 🚀 Technologies Used

| Technology | Purpose | Why |
|------------|---------|-----|
| **Node.js + Express** | Backend API | Fast development, lightweight |
| **Tesseract OCR** | Text extraction from images | Free, open-source, reliable |
| **Multer** | File upload handling | Standard multipart/form-data support |
| **Regex + Rule-based NLP** | Token extraction & classification | Deterministic, fast, transparent |

**No paid APIs, no databases, no frontend** - Pure backend service as per requirements.

## 📐 Architecture

### High-Level Flow

```mermaid
flowchart TD
    A[Input: Text or Image] --> B[Step 1: OCR Extraction]
    B --> C[Extract Raw Numeric Tokens]
    C --> D[Step 2: Digit Normalization]
    D --> E[Step 3: Context Classification]
    E --> F[Step 4: JSON Builder]
    F --> G{Guardrails Check}
    G -->|Valid| H[Return: status=ok]
    G -->|Invalid| I[Return: no_amounts_found]
```

### Processing Pipeline

```mermaid
flowchart LR
    subgraph OCR
        A1[Image] --> A2[Tesseract]
        A2 --> A3[Raw Text]
    end
    
    subgraph Extract
        B1[Raw Text] --> B2[Regex]
        B2 --> B3[Tokens + Context]
    end
    
    subgraph Normalize
        C1[Tokens] --> C2[OCR Corrections]
        C2 --> C3[Validated Numbers]
    end
    
    subgraph Classify
        D1[Numbers] --> D2[Keyword Matching]
        D2 --> D3[Labeled Amounts]
    end
```

## 🛠️ Installation

### Prerequisites

1. **Node.js** (v16 or higher)
   ```bash
   node --version
   ```

2. **Tesseract OCR** (required for image processing)
   
   **Windows:**
   ```powershell
   # Using Chocolatey
   choco install tesseract
   
   # Or download installer from:
   # https://github.com/UB-Mannheim/tesseract/wiki
   ```
   
   **macOS:**
   ```bash
   brew install tesseract
   ```
   
   **Linux (Ubuntu/Debian):**
   ```bash
   sudo apt-get update
   sudo apt-get install tesseract-ocr
   ```
   
   Verify installation:
   ```bash
   tesseract --version
   ```

### Project Setup

1. **Clone/Download the project**
   ```bash
   cd c:\Users\mkail\Desktop\plum-ai-powered-service
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment** (optional)
   ```bash
   cp .env.example .env
   # Edit .env if needed (PORT, MAX_FILE_SIZE_MB)
   ```

4. **Create uploads directory**
   ```bash
   mkdir uploads
   ```

## 🎮 Usage

### Start the Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

Server will start on `http://localhost:3000`

### API Endpoints

#### Health Check
```bash
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-07T10:30:00.000Z"
}
```

#### Extract Amounts
```bash
POST /extract
```

Accepts either:
- **JSON** with `text` field (for plain text input)
- **multipart/form-data** with `file` field (for images)

### Example Requests

#### 1. Text Input (Clean)

```bash
curl -X POST http://localhost:3000/extract \
  -H "Content-Type: application/json" \
  -d "{\"text\":\"Total: INR 1200 | Paid: 1000 | Due: 200 | Discount: 10%\"}"
```

**Response:**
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

#### 2. Text Input (With OCR Errors)

```bash
curl -X POST http://localhost:3000/extract \
  -H "Content-Type: application/json" \
  -d "{\"text\":\"T0tal: Rs l200 | Pald: 1OOO | Due: 2OO\"}"
```

The service will normalize:
- `l200` → `1200`
- `1OOO` → `1000`
- `2OO` → `200`

#### 3. Image Upload

```bash
curl -X POST http://localhost:3000/extract \
  -F "file=@examples/sample_bill.jpg"
```

#### 4. Guardrail Case (No Amounts)

```bash
curl -X POST http://localhost:3000/extract \
  -H "Content-Type: application/json" \
  -d "{\"text\":\"Some random text with no numbers\"}"
```

**Response:**
```json
{
  "status": "no_amounts_found",
  "reason": "document too noisy"
}
```

### PowerShell Examples

```powershell
# Text input
$body = @{
    text = "Total: INR 1200 | Paid: 1000 | Due: 200"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body

# Image upload
$filePath = "examples\sample_bill.jpg"
Invoke-RestMethod -Uri "http://localhost:3000/extract" `
    -Method Post `
    -Form @{ file = Get-Item $filePath }
```

## 🧪 Testing

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Test Coverage

Tests cover:
- ✅ Token extraction with regex
- ✅ OCR digit normalization (l→1, O→0, S→5, etc.)
- ✅ Context-based classification
- ✅ API endpoint integration
- ✅ Edge cases and guardrails

## 🎯 How It Works

### Step 1: Token Extraction

Uses regex patterns to find numeric tokens:
- Integers: `1200`
- Decimals: `1200.50`
- With commas: `1,200`
- With currency: `₹1200`, `Rs. 1200`, `$100`
- Percentages: `10%`

Each token preserves its context (30 chars before/after) for classification.

### Step 2: Normalization

Corrects common OCR errors:

| Error | Correction | Example |
|-------|------------|---------|
| `l` or `I` between digits | `1` | `l200` → `1200` |
| `O` or `o` | `0` | `1OOO` → `1000` |
| `S` | `5` | `S00` → `500` |
| `Z` | `2` | `Z50` → `250` |
| `B` | `8` | `B00` → `800` |
| Commas/spaces | Remove | `1,200` → `1200` |

### Step 3: Classification

Rule-based keyword matching with priority:

| Type | Keywords |
|------|----------|
| **total_bill** | total, grand total, invoice total, net amount, bill amount |
| **paid** | paid, received, amount paid, advance |
| **due** | due, balance, pending, outstanding |
| **discount** | discount, disc, off |
| **tax** | gst, tax, vat, cgst, sgst |
| **subtotal** | subtotal, sub total |

Priority: `total_bill > paid > due > discount > tax > subtotal`

### Step 4: Confidence Scoring

**OCR Confidence:**
- Base: 0.4
- +0.15 if >2 tokens found
- +0.1 if currency present
- -0.1 if >30% tokens have letters
- Range: [0.2, 0.95]

**Normalization Confidence (per token):**
- Base: 0.6
- +0.2 if no corrections needed
- -0.15 per correction
- +0.1 if currency in context
- Range: [0.2, 1.0]

**Classification Confidence (per token):**
- Base: 0.5
- +0.3 if exact keyword within 5 chars
- +0.1 if currency in context
- -0.2 if normalization confidence <0.4
- Range: [0.2, 1.0]

## 📁 Project Structure

```
amount-detection/
├─ src/
│  ├─ server.js              # Entry point
│  ├─ app.js                 # Express app setup
│  ├─ routes/
│  │  └─ extract.routes.js   # API routes
│  ├─ controllers/
│  │  └─ extract.controller.js  # Request handlers
│  ├─ services/
│  │  ├─ ocr.service.js      # Tesseract integration
│  │  ├─ extract.service.js  # Token extraction
│  │  ├─ normalize.service.js # OCR correction
│  │  └─ classify.service.js # Context classification
│  ├─ utils/
│  │  ├─ regex.js            # Regex patterns
│  │  ├─ confidence.js       # Confidence scoring
│  │  └─ provenance.js       # Source tracking
│  └─ config/
│     └─ tesseract.config.js # OCR settings
├─ tests/                    # Jest tests
├─ examples/                 # Sample files
├─ package.json
└─ README.md
```

## 🔍 Debugging

Enable verbose logging by checking console output:

```javascript
// The service logs each processing step:
// - Step 1: Token Extraction
// - Step 2: Normalization
// - Step 3: Classification
```

Common issues:

1. **"OCR extraction failed"**
   - Verify Tesseract is installed: `tesseract --version`
   - Check image format (JPEG, PNG supported)

2. **"no_amounts_found"**
   - Document may be too noisy
   - Try with clearer text/image

3. **Port already in use**
   - Change PORT in `.env` file

## 🚧 Known Limitations

1. **OCR Accuracy**: Depends on image quality; very poor scans may fail
2. **Language**: Currently English only
3. **Currency Detection**: Limited to INR, USD; others return `null`
4. **Complex Layouts**: Multi-column receipts may confuse classification
5. **Handwritten Text**: Not supported (Tesseract is for typed text)

## 🗺️ Future Enhancements

- [ ] Multi-language support
- [ ] Machine learning-based classification
- [ ] Better confidence calibration
- [ ] Support for table extraction
- [ ] Batch processing endpoint
- [ ] PDF support

## 📝 API Response Schema

### Success Response
```typescript
{
  currency: string | null,      // "INR", "USD", or null
  amounts: Array<{
    type: string,                // "total_bill" | "paid" | "due" | "tax" | "discount" | "subtotal" | "unknown"
    value: number,               // Numeric amount
    source: string               // "text: '...context snippet...'"
  }>,
  status: "ok"
}
```

### Guardrail Response
```typescript
{
  status: "no_amounts_found",
  reason: string                 // "document too noisy" | "could not normalize any amounts"
}
```

### Error Response
```typescript
{
  status: "error",
  message: string                // Error description
}
```

## 🤝 Contributing

This is an assignment project. For questions or issues, please contact the maintainer.

## 📄 License

MIT License

---

**Built with ❤️ for PLUM HQ Assignment**
