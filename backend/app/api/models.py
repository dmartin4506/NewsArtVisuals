"""Pydantic models for API request/response validation."""
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class KeywordResponse(BaseModel):
    """Response model for a single keyword."""
    id: int
    text: str
    week_id: str
    frequency: int
    avg_sentiment: float = Field(..., ge=-1, le=1)
    importance_score: float = Field(..., ge=0, le=1)
    entity_type: str
    
    class Config:
        from_attributes = True


class KeywordWithEmbedding(KeywordResponse):
    """Keyword response with embedding vector."""
    embedding: List[float]


class RelationshipResponse(BaseModel):
    """Response model for keyword relationship."""
    id: int
    keyword_1_id: int
    keyword_2_id: int
    keyword_1_text: Optional[str] = None
    keyword_2_text: Optional[str] = None
    strength: float = Field(..., ge=0, le=1)
    week_id: str
    
    class Config:
        from_attributes = True


class ArticleSummary(BaseModel):
    """Response model for article summary."""
    id: int
    title: str
    source: str
    url: str
    published_at: Optional[datetime]
    week_id: str
    
    class Config:
        from_attributes = True


class ArticleDetail(ArticleSummary):
    """Detailed article response with content."""
    content: Optional[str]
    scraped_at: Optional[datetime]


class WeeklySnapshotResponse(BaseModel):
    """Response model for weekly snapshot."""
    id: int
    week_id: str
    article_count: int
    keyword_count: int
    processed_at: datetime
    
    class Config:
        from_attributes = True


class WeeksListResponse(BaseModel):
    """Response model for available weeks list."""
    weeks: List[str]
    total_weeks: int


class KeywordDetailResponse(BaseModel):
    """Detailed response for a specific keyword including related articles."""
    keyword: KeywordResponse
    related_keywords: List[KeywordResponse]
    articles: List[ArticleSummary]
    relationships: List[RelationshipResponse]


class VisualizationDataResponse(BaseModel):
    """Complete data package for visualization."""
    week_id: str
    keywords: List[KeywordResponse]
    relationships: List[RelationshipResponse]
    metadata: WeeklySnapshotResponse


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    timestamp: datetime
    database: str
    version: str


class ScrapeResponse(BaseModel):
    """Response for manual scrape trigger."""
    success: bool
    message: str
    week_id: str
    articles_scraped: Optional[int] = None
    keywords_extracted: Optional[int] = None


