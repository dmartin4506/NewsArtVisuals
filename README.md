# Liquid Typography News Visualization

An interactive web application that visualizes news trends as a fluid, physics-based typography system where keywords float and interact like particles in a 3D liquid simulation.

![Liquid Typography Demo](demo-preview.png)

## Features

- **3D Fluid Physics Simulation**: Keywords behave as particles in a viscous medium with gravitational attraction, viscosity damping, and Brownian motion
- **Sentiment-Based Coloring**: Warm colors for positive news, cool colors for negative, neutral for gray
- **Interactive Exploration**: Click keywords to see details, hover for quick stats, drag to reposition
- **Semantic Relationships**: Visual connections between related keywords based on word embeddings
- **Weekly Time Travel**: Scrub through different weeks to see how topics evolve
- **Real-Time NLP Processing**: Automatic keyword extraction, sentiment analysis, and relationship mapping
- **Multiple News Sources**: Aggregates from BBC, Reuters, NPR, Al Jazeera, The Guardian, and Associated Press

## Architecture

```
NewsArtVisuals/
├── frontend/          # React + TypeScript + Three.js
├── backend/           # Python FastAPI + NLP pipeline
├── database/          # PostgreSQL schema
├── mock_data/         # Demo data generator
└── docker-compose.yml # Local development setup
```

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Three.js + React Three Fiber (3D rendering)
- Zustand (state management)
- Framer Motion (animations)
- TailwindCSS (styling)

**Backend:**
- Python 3.11 + FastAPI
- spaCy (NER + keyword extraction)
- Hugging Face Transformers (sentiment analysis)
- Sentence Transformers (embeddings)
- PostgreSQL + pgvector (database)
- Redis (caching)
- APScheduler (weekly scraping)

## Getting Started

### Prerequisites

- **Docker Desktop** (includes Docker & Docker Compose)
  - Download: https://www.docker.com/products/docker-desktop
  - Or use `docker` + `docker-compose` separately
- **Node.js 18+** (for frontend development)
- **8GB+ RAM** (for NLP models)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd NewsArtVisuals
   ```

2. **Start the backend services (PostgreSQL, Redis, FastAPI)**
   ```bash
   # Modern Docker Desktop (Docker Compose v2)
   docker compose up -d
   
   # OR older Docker Compose (v1)
   docker-compose up -d
   ```
   
   This will:
   - Start PostgreSQL on `localhost:5432`
   - Start Redis on `localhost:6379`
   - Build and start the backend API on `localhost:8000`
   - Download NLP models (first run takes ~5-10 minutes)
   
   **Note:** Use `docker compose` (no hyphen) with Docker Desktop, or `docker-compose` with standalone installation.

3. **Generate mock data**
   ```bash
   # Wait for backend to be ready (30 seconds), then:
   docker compose exec backend python /app/../mock_data/generate_demo_data.py
   
   # OR with older docker-compose:
   docker-compose exec backend python /app/../mock_data/generate_demo_data.py
   ```
   
   Or run locally:
   ```bash
   cd mock_data
   python generate_demo_data.py
   ```

4. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

5. **Start the frontend**
   ```bash
   npm run dev
   ```
   
   Frontend will be available at `http://localhost:5173`

### Verify Everything Works

1. Check backend health: `curl http://localhost:8000/api/health`
2. Check available weeks: `curl http://localhost:8000/api/weeks`
3. Open frontend: `http://localhost:5173`

## Usage

### Interacting with the Visualization

- **Rotate View**: Click and drag
- **Zoom**: Scroll wheel
- **Pan**: Right-click and drag (or Cmd+drag on Mac)
- **Hover Keyword**: See quick stats at the bottom
- **Click Keyword**: Open detailed sidebar with articles and relationships
- **Play/Pause**: Toggle animation in the top-right
- **Change Week**: Use the week selector to time-travel
- **Filter by Sentiment**: Toggle positive/neutral/negative keywords

### Triggering a Manual Scrape

```bash
curl -X POST http://localhost:8000/api/scrape/trigger
```

This will scrape the latest news, process it with NLP, and add it to the database.

### Scheduled Scraping

By default, the backend automatically scrapes news every Sunday at midnight. Configure this in `.env`:

```env
SCRAPE_SCHEDULE=0 0 * * 0  # Cron format: minute hour day month day_of_week
```

## API Documentation

Interactive API docs available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Key Endpoints

- `GET /api/weeks` - List all available weeks
- `GET /api/visualization/{week_id}` - Complete visualization data package
- `GET /api/keywords/{week_id}` - Keywords for a week
- `GET /api/keywords/{week_id}/{keyword}` - Keyword details
- `GET /api/relationships/{week_id}` - Semantic relationships
- `GET /api/articles/{week_id}` - Article summaries
- `POST /api/scrape/trigger` - Trigger manual scrape

## Development

### Backend Development

```bash
# Run backend locally (without Docker)
cd backend
pip install -r requirements.txt
python -m spacy download en_core_web_lg

# Set environment variables
export DATABASE_URL=postgresql://newsuser:newspass@localhost:5432/newsartvisuals
export REDIS_URL=redis://localhost:6379/0

# Run the server
python -m app.main
```

### Frontend Development

```bash
cd frontend
npm run dev     # Development server with hot reload
npm run build   # Production build
npm run preview # Preview production build
```

### Database Management

**Connect to PostgreSQL:**
```bash
docker-compose exec postgres psql -U newsuser -d newsartvisuals
```

**Run migrations:**
```bash
docker-compose exec backend alembic upgrade head
```

**Reset database:**
```bash
docker-compose down -v
docker-compose up -d
python mock_data/generate_demo_data.py
```

## Configuration

### Environment Variables

Create `backend/.env`:

```env
# Database
DATABASE_URL=postgresql://newsuser:newspass@localhost:5432/newsartvisuals

# Redis
REDIS_URL=redis://localhost:6379/0

# API
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Scraper
SCRAPE_SCHEDULE=0 0 * * 0
MAX_ARTICLES_PER_SOURCE=50

# NLP Models
SPACY_MODEL=en_core_web_lg
SENTENCE_TRANSFORMER_MODEL=all-MiniLM-L6-v2
SENTIMENT_MODEL=distilbert-base-uncased-finetuned-sst-2-english
```

## Project Structure

### Backend

```
backend/
├── app/
│   ├── main.py              # FastAPI entry point
│   ├── api/
│   │   ├── routes.py        # API endpoints
│   │   └── models.py        # Pydantic models
│   ├── database/
│   │   ├── models.py        # SQLAlchemy models
│   │   ├── crud.py          # Database operations
│   │   └── connection.py    # DB session management
│   ├── nlp/
│   │   ├── keyword_extractor.py  # spaCy NER
│   │   ├── sentiment_analyzer.py # Sentiment analysis
│   │   ├── embeddings.py         # Word embeddings
│   │   └── processor.py          # NLP pipeline orchestration
│   ├── scraper/
│   │   ├── feed_collector.py    # RSS scraping
│   │   └── sources.py            # News source configs
│   └── scheduler/
│       └── jobs.py              # Weekly scraping job
└── requirements.txt
```

### Frontend

```
frontend/
├── src/
│   ├── components/
│   │   ├── FluidCanvas.tsx       # Three.js scene
│   │   ├── KeywordParticles.tsx  # 3D particle rendering
│   │   ├── FluidPhysics.ts       # Physics simulation
│   │   ├── Sidebar.tsx           # Details panel
│   │   ├── Controls.tsx          # UI controls
│   │   └── MetadataOverlay.tsx   # Hover tooltip
│   ├── hooks/
│   │   ├── useNewsData.ts        # API data fetching
│   │   └── usePhysicsLoop.ts     # Animation loop
│   ├── store/
│   │   └── visualizationStore.ts # Global state
│   ├── types/
│   │   └── index.ts              # TypeScript types
│   └── App.tsx
└── package.json
```

## Performance Optimization

- **Backend**: Redis caching for frequently accessed endpoints
- **Frontend**: InstancedMesh for particle rendering, 60 FPS target
- **Database**: Indexed queries, pgvector for semantic search
- **NLP**: Batch processing, model caching

## Troubleshooting

### Backend won't start
- Ensure PostgreSQL and Redis are running: `docker-compose ps`
- Check logs: `docker-compose logs backend`
- Verify models are downloaded: `docker-compose exec backend python -c "import spacy; spacy.load('en_core_web_lg')"`

### No data showing
- Generate mock data: `python mock_data/generate_demo_data.py`
- Check API: `curl http://localhost:8000/api/weeks`
- Verify database: `docker-compose exec postgres psql -U newsuser -d newsartvisuals -c "SELECT COUNT(*) FROM keywords;"`

### Frontend errors
- Clear cache: `rm -rf frontend/node_modules frontend/.vite`
- Reinstall: `cd frontend && npm install`
- Check API proxy in `vite.config.ts`

### Low FPS
- Reduce particle count (fewer keywords)
- Disable bloom post-processing
- Lower `dpr` in Canvas component

## Future Enhancements

- [ ] Cloud deployment (Railway/Vercel)
- [ ] Week-over-week comparison view
- [ ] Historical trending charts
- [ ] High-res image/video export
- [ ] Source diversity indicators
- [ ] Ambient generative audio
- [ ] Real-time websocket updates
- [ ] User-customizable color schemes

## License

MIT

## Credits

Built with Three.js, FastAPI, spaCy, Hugging Face Transformers, and lots of ☕.

