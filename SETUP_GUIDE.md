# Setup Guide - Liquid Typography News Visualization

Complete step-by-step guide to get the project running locally.

## Prerequisites Check

Before starting, ensure you have:

- [ ] Docker Desktop installed and running
- [ ] Docker Compose v2.0+
- [ ] Node.js 18+ and npm
- [ ] 8GB+ available RAM
- [ ] ~5GB free disk space (for models)
- [ ] Terminal/command line access

Check versions:
```bash
docker --version          # Should be 20.10+
docker-compose --version  # Should be 2.0+
node --version           # Should be 18+
npm --version            # Should be 9+
```

## Step-by-Step Installation

### 1. Clone and Navigate

```bash
cd /Users/dylanmartin/NewsArtVisuals
```

### 2. Start Backend Services

```bash
# Start PostgreSQL, Redis, and FastAPI backend
docker-compose up -d

# Check if services are running
docker-compose ps
```

**Expected output:**
```
NAME                  STATUS    PORTS
newsart_postgres      Up        0.0.0.0:5432->5432/tcp
newsart_redis         Up        0.0.0.0:6379->6379/tcp
newsart_backend       Up        0.0.0.0:8000->8000/tcp
```

### 3. Wait for Backend to Initialize

First run will download ML models (~2GB). This takes 5-10 minutes.

**Monitor logs:**
```bash
docker-compose logs -f backend
```

**Wait for:**
```
✓ Database initialized
✓ Scheduler started
Backend ready! 🚀
```

Press `Ctrl+C` to stop following logs.

### 4. Generate Demo Data

```bash
# Option A: Using Docker
docker-compose exec backend python /app/../mock_data/generate_demo_data.py

# Option B: Direct execution (if backend is running in Docker)
cd mock_data
python generate_demo_data.py
```

**Expected output:**
```
Initializing database...
Database tables created successfully!

Generating data for 2025-W48...
  Created 45 keywords
  Created 127 keyword relationships
  ✓ Week 2025-W48 complete!
...
Mock data generation complete!
```

### 5. Verify Backend

```bash
# Test health endpoint
curl http://localhost:8000/api/health

# Expected response:
# {"status":"healthy","timestamp":"...","database":"connected","version":"1.0.0"}

# Check available weeks
curl http://localhost:8000/api/weeks

# Expected response:
# {"weeks":["2025-W50","2025-W49","2025-W48"],"total_weeks":3}
```

### 6. Install Frontend Dependencies

```bash
cd frontend
npm install
```

**This will install:**
- React + TypeScript
- Three.js + React Three Fiber
- Zustand, Framer Motion
- TailwindCSS
- And all dependencies (~300MB)

### 7. Start Frontend Development Server

```bash
npm run dev
```

**Expected output:**
```
VITE v5.0.11  ready in 1234 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### 8. Open in Browser

Navigate to: **http://localhost:5173**

You should see:
- 3D visualization with floating keywords
- Control panel at the top
- Keywords in different colors based on sentiment
- Connections between related keywords

## Testing the Visualization

### Basic Interactions

1. **Rotate the view**: Click and drag in the 3D space
2. **Zoom**: Use mouse wheel
3. **Hover a keyword**: See quick stats appear at the bottom
4. **Click a keyword**: Opens sidebar with details and articles
5. **Change week**: Use the dropdown in the top-right
6. **Play/Pause**: Toggle animation with the button

### Verify Features

- [ ] Keywords are visible and floating
- [ ] Lines connect related keywords
- [ ] Colors vary (warm, cool, neutral)
- [ ] Hover shows tooltip
- [ ] Click opens sidebar
- [ ] Week selector changes data
- [ ] Play/pause button works
- [ ] Sentiment filters work

## Troubleshooting

### Backend Issues

**Problem: "Connection refused" on port 8000**
```bash
# Check if backend container is running
docker-compose ps

# If not, restart
docker-compose restart backend

# View logs for errors
docker-compose logs backend
```

**Problem: "Database connection failed"**
```bash
# Check PostgreSQL
docker-compose exec postgres pg_isready

# Restart database
docker-compose restart postgres

# Recreate database
docker-compose down -v
docker-compose up -d
```

**Problem: "Models not found"**
```bash
# Download spaCy model manually
docker-compose exec backend python -m spacy download en_core_web_lg

# Restart backend
docker-compose restart backend
```

### Frontend Issues

**Problem: "Module not found" errors**
```bash
# Clear and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Problem: "Cannot connect to API"**
```bash
# Check Vite proxy configuration
cat frontend/vite.config.ts

# Verify backend is accessible
curl http://localhost:8000/api/health
```

**Problem: "White screen / no visualization"**
```bash
# Check browser console for errors (F12)
# Verify data is loading
curl http://localhost:8000/api/visualization/2025-W50
```

### Data Issues

**Problem: "No weeks available"**
```bash
# Regenerate mock data
docker-compose exec backend python /app/../mock_data/generate_demo_data.py

# Or run locally
cd mock_data
python generate_demo_data.py
```

**Problem: "No keywords showing"**
```bash
# Check database
docker-compose exec postgres psql -U newsuser -d newsartvisuals

# Run SQL query
SELECT week_id, COUNT(*) FROM keywords GROUP BY week_id;

# Exit with \q
```

### Performance Issues

**Problem: Low FPS / laggy visualization**
- Close other browser tabs
- Disable browser extensions
- Reduce browser zoom to 100%
- Check Activity Monitor / Task Manager (CPU/RAM usage)
- Try disabling bloom effect (edit `FluidCanvas.tsx`)

**Problem: High RAM usage**
- NLP models need ~4GB RAM
- Frontend dev server needs ~1GB
- If RAM is limited, close other applications

## Next Steps

### Scrape Real News

Trigger a manual scrape:
```bash
curl -X POST http://localhost:8000/api/scrape/trigger
```

This will:
1. Fetch articles from BBC, Reuters, NPR, etc.
2. Extract keywords using NLP
3. Analyze sentiment
4. Calculate relationships
5. Store in database

**Note:** First real scrape takes ~10-15 minutes to process.

### Customize

- **Add news sources**: Edit `backend/app/scraper/sources.py`
- **Adjust physics**: Modify `frontend/src/components/FluidPhysics.ts`
- **Change colors**: Update sentiment color mapping
- **Modify scrape schedule**: Change `SCRAPE_SCHEDULE` in `.env`

### Deploy to Production

(Future enhancement - see README for cloud deployment plans)

## Useful Commands

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (resets database)
docker-compose down -v

# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs postgres

# Restart a service
docker-compose restart backend

# Rebuild backend after code changes
docker-compose up -d --build backend

# Run backend shell
docker-compose exec backend bash

# Run psql
docker-compose exec postgres psql -U newsuser -d newsartvisuals

# Frontend build for production
cd frontend && npm run build
```

## Support

If you encounter issues not covered here:

1. Check logs: `docker-compose logs`
2. Verify services: `docker-compose ps`
3. Test API manually: `curl http://localhost:8000/api/health`
4. Check browser console (F12)
5. Review error messages carefully

## Success Checklist

- [x] Docker containers running (postgres, redis, backend)
- [x] Backend API responding at http://localhost:8000
- [x] Database contains mock data (3 weeks)
- [x] Frontend running at http://localhost:5173
- [x] Visualization shows 3D floating keywords
- [x] Interactions work (hover, click, rotate)
- [x] Week selector changes data
- [x] Sidebar opens with keyword details

**Congratulations! Your Liquid Typography News Visualization is running! 🎉**


