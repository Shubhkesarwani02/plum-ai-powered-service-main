# Docker Commands Reference

## Service Management

### Start the Service
```bash
# Build the Docker image
docker build -t plum-amount-detection .

# Run the container
docker run -d -p 3000:3000 --name plum-service plum-amount-detection
```

### Monitor the Service
```bash
# Check container status
docker ps

# View logs
docker logs plum-service

# Follow logs in real-time
docker logs -f plum-service

# Check health status
curl http://localhost:3000/health
```

### Stop and Clean Up
```bash
# Stop the container
docker stop plum-service

# Remove the container
docker rm plum-service

# Remove the image
docker rmi plum-amount-detection
```

### Restart the Service
```bash
# Restart existing container
docker restart plum-service

# Or stop, remove, and start fresh
docker stop plum-service && docker rm plum-service
docker run -d -p 3000:3000 --name plum-service plum-amount-detection
```

## Development

### Local Development (Without Docker)
```bash
# Install dependencies
npm install

# Start the service
npm start

# Start with auto-reload
npm run dev
```

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## API Testing

### Health Check
```bash
curl http://localhost:3000/health
```

### Extract Amounts from Image
```bash
curl -X POST http://localhost:3000/extract \
  -F "file=@/path/to/your/image.jpg"
```

## Troubleshooting

### Container won't start
```bash
# Check logs for errors
docker logs plum-service

# Verify image was built correctly
docker images | grep plum-amount-detection
```

### Port already in use
```bash
# Find what's using port 3000
lsof -i :3000

# Or use a different port
docker run -d -p 8080:3000 --name plum-service plum-amount-detection
```

### Container exists but is stopped
```bash
# Start existing container
docker start plum-service

# Or remove and create new
docker rm plum-service
docker run -d -p 3000:3000 --name plum-service plum-amount-detection
```
