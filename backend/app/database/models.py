"""SQLAlchemy database models for news visualization."""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey, DateTime, Index
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector

Base = declarative_base()


class Article(Base):
    """Article model for storing scraped news articles."""
    __tablename__ = "articles"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(Text, nullable=False)
    content = Column(Text)
    source = Column(String(100))
    url = Column(Text, unique=True)
    published_at = Column(DateTime)
    scraped_at = Column(DateTime, default=datetime.utcnow)
    week_id = Column(String(10), index=True)  # e.g., "2025-W50"
    
    def __repr__(self):
        return f"<Article(id={self.id}, title='{self.title[:50]}...', week={self.week_id})>"


class Keyword(Base):
    """Keyword model for storing extracted and processed keywords."""
    __tablename__ = "keywords"
    
    id = Column(Integer, primary_key=True, index=True)
    text = Column(String(100), nullable=False)
    week_id = Column(String(10), nullable=False, index=True)
    frequency = Column(Integer, default=1)
    avg_sentiment = Column(Float, default=0.0)  # -1 to 1
    importance_score = Column(Float, default=0.0)  # TF-IDF or similar
    entity_type = Column(String(50))  # PERSON, ORG, GPE, EVENT, etc.
    embedding = Column(Vector(384))  # Sentence transformer embedding
    
    # Relationships
    relationships_from = relationship(
        "KeywordRelationship",
        foreign_keys="KeywordRelationship.keyword_1_id",
        back_populates="keyword_1"
    )
    relationships_to = relationship(
        "KeywordRelationship",
        foreign_keys="KeywordRelationship.keyword_2_id",
        back_populates="keyword_2"
    )
    
    # Composite unique constraint on text + week_id
    __table_args__ = (
        Index('idx_keyword_text_week', 'text', 'week_id', unique=True),
    )
    
    def __repr__(self):
        return f"<Keyword(id={self.id}, text='{self.text}', week={self.week_id})>"


class KeywordRelationship(Base):
    """Model for semantic relationships between keywords."""
    __tablename__ = "keyword_relationships"
    
    id = Column(Integer, primary_key=True, index=True)
    keyword_1_id = Column(Integer, ForeignKey("keywords.id"), nullable=False)
    keyword_2_id = Column(Integer, ForeignKey("keywords.id"), nullable=False)
    strength = Column(Float, default=0.0)  # 0 to 1
    week_id = Column(String(10), index=True)
    
    # Relationships
    keyword_1 = relationship("Keyword", foreign_keys=[keyword_1_id], back_populates="relationships_from")
    keyword_2 = relationship("Keyword", foreign_keys=[keyword_2_id], back_populates="relationships_to")
    
    __table_args__ = (
        Index('idx_relationship_keywords', 'keyword_1_id', 'keyword_2_id'),
    )
    
    def __repr__(self):
        return f"<KeywordRelationship(k1={self.keyword_1_id}, k2={self.keyword_2_id}, strength={self.strength})>"


class WeeklySnapshot(Base):
    """Model for storing metadata about weekly data snapshots."""
    __tablename__ = "weekly_snapshots"
    
    id = Column(Integer, primary_key=True, index=True)
    week_id = Column(String(10), unique=True, nullable=False)
    article_count = Column(Integer, default=0)
    keyword_count = Column(Integer, default=0)
    processed_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<WeeklySnapshot(week={self.week_id}, articles={self.article_count}, keywords={self.keyword_count})>"


