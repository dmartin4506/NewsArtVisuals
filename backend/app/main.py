"""Main FastAPI application entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

from app.api.routes import router
from app.database.connection import init_db
from app.scheduler.jobs import start_scheduler, stop_scheduler

load_dotenv()

# CORS settings
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events for startup and shutdown."""
    # Startup
    print("\n" + "="*60)
    print("Starting NewsArtVisuals Backend")
    print("="*60 + "\n")
    
    # Initialize database
    print("Initializing database...")
    try:
        init_db()
        print("✓ Database initialized")
    except Exception as e:
        print(f"✗ Database initialization error: {e}")
    
    # Start scheduler
    print("Starting background scheduler...")
    try:
        start_scheduler()
    except Exception as e:
        print(f"✗ Scheduler error: {e}")
    
    print("\n" + "="*60)
    print("Backend ready! 🚀")
    print("="*60 + "\n")
    
    yield
    
    # Shutdown
    print("\nShutting down scheduler...")
    stop_scheduler()
    print("✓ Shutdown complete")


# Create FastAPI app
app = FastAPI(
    title="NewsArtVisuals API",
    description="Backend API for Liquid Typography News Visualization",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(router)


@app.get("/")
def root():
    """Root endpoint."""
    return {
        "message": "NewsArtVisuals API",
        "version": "1.0.0",
        "docs": "/docs"
    }


if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("API_HOST", "0.0.0.0")
    port = int(os.getenv("API_PORT", 8000))
    
    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=True
    )


