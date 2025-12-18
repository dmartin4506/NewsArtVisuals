"""CRUD operations for database models."""
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime
from app.database.models import Article, Keyword, KeywordRelationship, WeeklySnapshot


# Article operations
def create_article(db: Session, article_data: Dict[str, Any]) -> Article:
    """Create a new article."""
    article = Article(**article_data)
    db.add(article)
    db.commit()
    db.refresh(article)
    return article


def get_articles_by_week(db: Session, week_id: str, limit: int = 100) -> List[Article]:
    """Get all articles for a specific week."""
    return db.query(Article).filter(Article.week_id == week_id).limit(limit).all()


def get_article_by_url(db: Session, url: str) -> Optional[Article]:
    """Get article by URL (for deduplication)."""
    return db.query(Article).filter(Article.url == url).first()


# Keyword operations
def create_keyword(db: Session, keyword_data: Dict[str, Any]) -> Keyword:
    """Create a new keyword."""
    keyword = Keyword(**keyword_data)
    db.add(keyword)
    db.commit()
    db.refresh(keyword)
    return keyword


def get_keywords_by_week(db: Session, week_id: str) -> List[Keyword]:
    """Get all keywords for a specific week."""
    return db.query(Keyword).filter(Keyword.week_id == week_id).all()


def get_keyword_by_text_and_week(db: Session, text: str, week_id: str) -> Optional[Keyword]:
    """Get a specific keyword by text and week."""
    return db.query(Keyword).filter(
        and_(Keyword.text == text, Keyword.week_id == week_id)
    ).first()


def update_keyword(db: Session, keyword_id: int, update_data: Dict[str, Any]) -> Keyword:
    """Update keyword fields."""
    keyword = db.query(Keyword).filter(Keyword.id == keyword_id).first()
    if keyword:
        for key, value in update_data.items():
            setattr(keyword, key, value)
        db.commit()
        db.refresh(keyword)
    return keyword


# Keyword relationship operations
def create_relationship(db: Session, relationship_data: Dict[str, Any]) -> KeywordRelationship:
    """Create a keyword relationship."""
    relationship = KeywordRelationship(**relationship_data)
    db.add(relationship)
    db.commit()
    db.refresh(relationship)
    return relationship


def get_relationships_by_week(db: Session, week_id: str) -> List[KeywordRelationship]:
    """Get all keyword relationships for a specific week."""
    return db.query(KeywordRelationship).filter(KeywordRelationship.week_id == week_id).all()


def get_relationships_for_keyword(db: Session, keyword_id: int) -> List[KeywordRelationship]:
    """Get all relationships involving a specific keyword."""
    return db.query(KeywordRelationship).filter(
        (KeywordRelationship.keyword_1_id == keyword_id) | 
        (KeywordRelationship.keyword_2_id == keyword_id)
    ).all()


# Weekly snapshot operations
def create_weekly_snapshot(db: Session, snapshot_data: Dict[str, Any]) -> WeeklySnapshot:
    """Create a weekly snapshot."""
    snapshot = WeeklySnapshot(**snapshot_data)
    db.add(snapshot)
    db.commit()
    db.refresh(snapshot)
    return snapshot


def get_all_weeks(db: Session) -> List[WeeklySnapshot]:
    """Get all available weeks."""
    return db.query(WeeklySnapshot).order_by(WeeklySnapshot.week_id.desc()).all()


def get_weekly_snapshot(db: Session, week_id: str) -> Optional[WeeklySnapshot]:
    """Get a specific weekly snapshot."""
    return db.query(WeeklySnapshot).filter(WeeklySnapshot.week_id == week_id).first()


# Utility functions
def get_week_id_from_date(date: datetime) -> str:
    """Convert a date to week_id format (e.g., '2025-W50')."""
    year, week, _ = date.isocalendar()
    return f"{year}-W{week:02d}"


def get_current_week_id() -> str:
    """Get the current week_id."""
    return get_week_id_from_date(datetime.now())


