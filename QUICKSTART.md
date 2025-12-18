# Quick Start - Choose Your Method

## Method 1: Automatic Script (Recommended)

```bash
cd /Users/dylanmartin/NewsArtVisuals
./start.sh
```

## Method 2: Manual Commands

### If you have Docker Desktop (with new `docker compose`):

```bash
# Start services
docker compose up -d

# Wait 30 seconds for backend to initialize, then generate data
docker compose exec backend python /app/../mock_data/generate_demo_data.py

# Install frontend dependencies (first time only)
cd frontend
npm install

# Start frontend
npm run dev
```

### If you have older Docker Compose (`docker-compose`):

```bash
# Start services
docker-compose up -d

# Wait 30 seconds, then generate data
docker-compose exec backend python /app/../mock_data/generate_demo_data.py

# Install frontend dependencies (first time only)
cd frontend
npm install

# Start frontend
npm run dev
```

## Troubleshooting

### Issue: "docker-compose not found"

**Solution 1:** Use new Docker Compose syntax
```bash
docker compose up -d
```

**Solution 2:** Install Docker Desktop
- Download from: https://www.docker.com/products/docker-desktop
- Docker Desktop includes both `docker` and `docker compose`

**Solution 3:** Install standalone Docker Compose
```bash
# Mac with Homebrew
brew install docker-compose

# Or download from: https://docs.docker.com/compose/install/
```

### Issue: "Cannot connect to Docker daemon"

**Solution:** Start Docker Desktop
- Open Docker Desktop application
- Wait for it to show "Running" status
- Try the command again

### Issue: "Port already in use"

**Solution:** Stop conflicting services
```bash
# Check what's using port 5432 (PostgreSQL)
lsof -i :5432

# Check port 8000 (Backend)
lsof -i :8000

# Stop the processes or change ports in docker-compose.yml
```

## Verify Installation

```bash
# Check Docker
docker --version
# Should show: Docker version 20.10+

# Check Docker Compose (new)
docker compose version
# Should show: Docker Compose version 2.0+

# OR check Docker Compose (old)
docker-compose --version
# Should show: docker-compose version 1.29+

# Check Node.js
node --version
# Should show: v18+ or v20+
```

## Common Commands

```bash
# Check running containers
docker ps

# View backend logs
docker compose logs backend -f
# OR: docker-compose logs backend -f

# Stop all services
docker compose down
# OR: docker-compose down

# Restart a service
docker compose restart backend
# OR: docker-compose restart backend

# Remove all data (reset database)
docker compose down -v
# OR: docker-compose down -v
```

## Next Steps

Once everything is running:

1. **Backend API:** http://localhost:8000/docs
2. **Frontend:** http://localhost:5173
3. **Check health:** `curl http://localhost:8000/api/health`

---

**Need help?** See `SETUP_GUIDE.md` for detailed troubleshooting.


