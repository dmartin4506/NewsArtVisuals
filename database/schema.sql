-- Initial database schema for NewsArtVisuals
-- This file is for reference; SQLAlchemy will handle table creation

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Articles table
CREATE TABLE IF NOT EXISTS articles (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT,
    source VARCHAR(100),
    url TEXT UNIQUE,
    published_at TIMESTAMP,
    scraped_at TIMESTAMP DEFAULT NOW(),
    week_id VARCHAR(10)
);

CREATE INDEX IF NOT EXISTS idx_articles_week_id ON articles(week_id);
CREATE INDEX IF NOT EXISTS idx_articles_url ON articles(url);

-- Keywords table
CREATE TABLE IF NOT EXISTS keywords (
    id SERIAL PRIMARY KEY,
    text VARCHAR(100) NOT NULL,
    week_id VARCHAR(10) NOT NULL,
    frequency INT DEFAULT 1,
    avg_sentiment FLOAT DEFAULT 0.0,
    importance_score FLOAT DEFAULT 0.0,
    entity_type VARCHAR(50),
    embedding VECTOR(384)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_keyword_text_week ON keywords(text, week_id);
CREATE INDEX IF NOT EXISTS idx_keywords_week_id ON keywords(week_id);

-- Keyword relationships table
CREATE TABLE IF NOT EXISTS keyword_relationships (
    id SERIAL PRIMARY KEY,
    keyword_1_id INT REFERENCES keywords(id) ON DELETE CASCADE,
    keyword_2_id INT REFERENCES keywords(id) ON DELETE CASCADE,
    strength FLOAT DEFAULT 0.0,
    week_id VARCHAR(10)
);

CREATE INDEX IF NOT EXISTS idx_relationship_keywords ON keyword_relationships(keyword_1_id, keyword_2_id);
CREATE INDEX IF NOT EXISTS idx_relationships_week_id ON keyword_relationships(week_id);

-- Weekly snapshots table
CREATE TABLE IF NOT EXISTS weekly_snapshots (
    id SERIAL PRIMARY KEY,
    week_id VARCHAR(10) UNIQUE NOT NULL,
    article_count INT DEFAULT 0,
    keyword_count INT DEFAULT 0,
    processed_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_weekly_snapshots_week_id ON weekly_snapshots(week_id);


