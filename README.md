# AI-Powered Amount Detection Service

Backend service for detecting and extracting monetary amounts from medical documents using OCR and AI-powered classification.

## 🚀 Quick Start

### Using Docker (Recommended)

```bash
# Build and run with Docker
docker build -t plum-amount-detection .
docker run -p 3000:3000 plum-amount-detection
```

### Local Development

```bash
# Install dependencies
npm install

# Start the service
npm start

# For development with auto-reload
npm run dev
```

## 📝 Documentation

All project documentation is available in the [`docs/`](./docs/) folder:

- [Project Summary](./docs/PROJECT_SUMMARY.md)
- [Quick Start Guide](./docs/QUICKSTART.md)
- [Docker Setup](./docs/DOCKER.md)
- [Submission Checklist](./docs/SUBMISSION_CHECKLIST.md)
- [Postman Collection](./docs/postman_collection.json)

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📦 Project Structure

```
.
├── src/                    # Application source code
│   ├── controllers/        # Request handlers
│   ├── services/           # Business logic
│   ├── routes/            # API routes
│   ├── utils/             # Helper functions
│   └── config/            # Configuration files
├── tests/                 # Test files
├── examples/              # Sample files for testing
├── docs/                  # Documentation
└── Dockerfile             # Docker configuration
```

## 🔌 API Endpoints

- `POST /api/extract` - Extract amounts from uploaded images
- `GET /health` - Health check endpoint

## 🛠️ Tech Stack

- Node.js + Express
- Tesseract OCR
- Jest for testing
- Docker

## 📄 License

MIT
