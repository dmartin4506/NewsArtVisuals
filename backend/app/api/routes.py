"""API routes for news visualization backend."""
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List
from datetime import datetime
import redis
import json
import os

from app.database.connection import get_db
from app.database import crud
from app.api.models import (
    KeywordResponse, RelationshipResponse, ArticleSummary, ArticleDetail,
    WeeklySnapshotResponse, WeeksListResponse, KeywordDetailResponse,
    VisualizationDataResponse, HealthResponse, ScrapeResponse
)
from app.scraper.feed_collector import scrape_and_process_week

router = APIRouter(prefix="/api", tags=["news-visualization"])

# Redis connection
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
try:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)
    redis_client.ping()
    REDIS_AVAILABLE = True
except Exception as e:
    print(f"Redis not available: {e}")
    redis_client = None
    REDIS_AVAILABLE = False

CACHE_TTL = 3600  # 1 hour


def get_cached(key: str):
    """Get data from Redis cache."""
    if not REDIS_AVAILABLE:
        return None
    try:
        data = redis_client.get(key)
        if data:
            return json.loads(data)
    except Exception as e:
        print(f"Cache read error: {e}")
    return None


def set_cache(key: str, data: any, ttl: int = CACHE_TTL):
    """Set data in Redis cache."""
    if not REDIS_AVAILABLE:
        return
    try:
        redis_client.setex(key, ttl, json.dumps(data))
    except Exception as e:
        print(f"Cache write error: {e}")


@router.get("/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    """Health check endpoint."""
    try:
        # Test database connection
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        db_status = "disconnected"
    
    return {
        "status": "healthy" if db_status == "connected" else "unhealthy",
        "timestamp": datetime.now(),
        "database": db_status,
        "version": "1.0.0"
    }


@router.get("/weeks", response_model=WeeksListResponse)
def get_available_weeks(db: Session = Depends(get_db)):
    """Get list of all available weeks."""
    cache_key = "weeks:list"
    cached = get_cached(cache_key)
    
    if cached:
        return cached
    
    snapshots = crud.get_all_weeks(db)
    weeks = [snapshot.week_id for snapshot in snapshots]
    
    response = {
        "weeks": weeks,
        "total_weeks": len(weeks)
    }
    
    set_cache(cache_key, response)
    return response


@router.get("/keywords/{week_id}", response_model=List[KeywordResponse])
def get_keywords_by_week(week_id: str, db: Session = Depends(get_db)):
    """Get all keywords for a specific week."""
    cache_key = f"keywords:{week_id}"
    cached = get_cached(cache_key)
    
    if cached:
        return cached
    
    keywords = crud.get_keywords_by_week(db, week_id)
    
    if not keywords:
        raise HTTPException(status_code=404, detail=f"No keywords found for week {week_id}")
    
    response = [KeywordResponse.model_validate(kw) for kw in keywords]
    set_cache(cache_key, [kw.model_dump() for kw in response])
    
    return response


@router.get("/keywords/{week_id}/{keyword_text}", response_model=KeywordDetailResponse)
def get_keyword_detail(week_id: str, keyword_text: str, db: Session = Depends(get_db)):
    """Get detailed information about a specific keyword."""
    # Get the keyword
    keyword = crud.get_keyword_by_text_and_week(db, keyword_text, week_id)
    
    if not keyword:
        raise HTTPException(status_code=404, detail=f"Keyword '{keyword_text}' not found for week {week_id}")
    
    # Get related keywords through relationships
    relationships = crud.get_relationships_for_keyword(db, keyword.id)
    related_keyword_ids = set()
    
    for rel in relationships:
        if rel.keyword_1_id == keyword.id:
            related_keyword_ids.add(rel.keyword_2_id)
        else:
            related_keyword_ids.add(rel.keyword_1_id)
    
    # Fetch related keywords
    related_keywords = []
    for kw_id in related_keyword_ids:
        kw = db.query(crud.Keyword).filter(crud.Keyword.id == kw_id).first()
        if kw:
            related_keywords.append(KeywordResponse.model_validate(kw))
    
    # Get articles containing this keyword (simplified - in production would track this)
    articles = crud.get_articles_by_week(db, week_id, limit=10)
    article_summaries = [ArticleSummary.model_validate(article) for article in articles[:5]]
    
    return {
        "keyword": KeywordResponse.model_validate(keyword),
        "related_keywords": related_keywords,
        "articles": article_summaries,
        "relationships": [RelationshipResponse.model_validate(rel) for rel in relationships]
    }


@router.get("/relationships/{week_id}", response_model=List[RelationshipResponse])
def get_relationships_by_week(week_id: str, db: Session = Depends(get_db)):
    """Get all keyword relationships for a specific week."""
    cache_key = f"relationships:{week_id}"
    cached = get_cached(cache_key)
    
    if cached:
        return cached
    
    relationships = crud.get_relationships_by_week(db, week_id)
    
    if not relationships:
        raise HTTPException(status_code=404, detail=f"No relationships found for week {week_id}")
    
    # Enrich with keyword text
    response = []
    for rel in relationships:
        rel_dict = RelationshipResponse.model_validate(rel).model_dump()
        rel_dict["keyword_1_text"] = rel.keyword_1.text if rel.keyword_1 else None
        rel_dict["keyword_2_text"] = rel.keyword_2.text if rel.keyword_2 else None
        response.append(rel_dict)
    
    set_cache(cache_key, response)
    return response


@router.get("/articles/{week_id}", response_model=List[ArticleSummary])
def get_articles_by_week(week_id: str, limit: int = 50, db: Session = Depends(get_db)):
    """Get article summaries for a specific week."""
    articles = crud.get_articles_by_week(db, week_id, limit=limit)
    
    if not articles:
        raise HTTPException(status_code=404, detail=f"No articles found for week {week_id}")
    
    return [ArticleSummary.model_validate(article) for article in articles]


@router.get("/visualization/{week_id}", response_model=VisualizationDataResponse)
def get_visualization_data(week_id: str, db: Session = Depends(get_db)):
    """Get complete visualization data package for a week."""
    cache_key = f"visualization:{week_id}"
    cached = get_cached(cache_key)
    
    if cached:
        return cached
    
    # Get snapshot
    snapshot = crud.get_weekly_snapshot(db, week_id)
    if not snapshot:
        raise HTTPException(status_code=404, detail=f"Week {week_id} not found")
    
    # Get keywords
    keywords = crud.get_keywords_by_week(db, week_id)
    
    # Get relationships
    relationships = crud.get_relationships_by_week(db, week_id)
    
    # Enrich relationships with keyword text
    enriched_relationships = []
    for rel in relationships:
        rel_dict = RelationshipResponse.model_validate(rel).model_dump()
        rel_dict["keyword_1_text"] = rel.keyword_1.text if rel.keyword_1 else None
        rel_dict["keyword_2_text"] = rel.keyword_2.text if rel.keyword_2 else None
        enriched_relationships.append(rel_dict)
    
    response = {
        "week_id": week_id,
        "keywords": [KeywordResponse.model_validate(kw).model_dump() for kw in keywords],
        "relationships": enriched_relationships,
        "metadata": WeeklySnapshotResponse.model_validate(snapshot).model_dump()
    }
    
    set_cache(cache_key, response, ttl=7200)  # Cache for 2 hours
    return response


@router.post("/scrape/trigger", response_model=ScrapeResponse)
def trigger_manual_scrape(background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Manually trigger a news scrape (admin endpoint)."""
    from app.scheduler.jobs import weekly_scrape_job
    
    def run_scrape():
        try:
            # Use the full job that saves to database
            weekly_scrape_job()
            print("Manual scrape completed and saved to database")
            
            # Clear cache so new data is visible
            if REDIS_AVAILABLE:
                try:
                    redis_client.flushdb()
                    print("Cache cleared")
                except Exception as e:
                    print(f"Cache clear error: {e}")
        except Exception as e:
            print(f"Manual scrape failed: {e}")
            import traceback
            traceback.print_exc()
    
    background_tasks.add_task(run_scrape)
    
    return {
        "success": True,
        "message": "Scraping job started in background. This may take several minutes.",
        "week_id": crud.get_current_week_id()
    }


