# Docker Setup

## Build Docker Image

```bash
docker build -t amount-detection-service .
```

## Run Docker Container

```bash
docker run -d \
  --name amount-detection \
  -p 3000:3000 \
  -e NODE_ENV=production \
  amount-detection-service
```

## Test Docker Container

```bash
# Check health
curl http://localhost:3000/health

# Test extraction
curl -X POST http://localhost:3000/extract \
  -H "Content-Type: application/json" \
  -d '{"text":"Total: INR 1200 | Paid: 1000"}'
```

## View Logs

```bash
docker logs amount-detection
```

## Stop Container

```bash
docker stop amount-detection
docker rm amount-detection
```

## Docker Compose (Optional)

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - MAX_FILE_SIZE_MB=10
    volumes:
      - ./uploads:/app/uploads
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```
