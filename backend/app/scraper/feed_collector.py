"""RSS feed collection and article scraping."""
import feedparser
import requests
from bs4 import BeautifulSoup
from datetime import datetime
from typing import List, Dict, Optional
import time
import os
from app.scraper.sources import get_all_sources

MAX_ARTICLES_PER_SOURCE = int(os.getenv("MAX_ARTICLES_PER_SOURCE", 50))
REQUEST_TIMEOUT = 10  # seconds


def fetch_rss_feed(url: str) -> Optional[feedparser.FeedParserDict]:
    """
    Fetch and parse an RSS feed.
    
    Args:
        url: RSS feed URL
    
    Returns:
        Parsed feed or None if error
    """
    try:
        feed = feedparser.parse(url)
        if feed.bozo:  # Check for parsing errors
            print(f"  Warning: Feed parsing issue for {url}")
        return feed
    except Exception as e:
        print(f"  Error fetching feed {url}: {e}")
        return None


def extract_article_content(url: str) -> str:
    """
    Fetch and extract article content from URL.
    
    Args:
        url: Article URL
    
    Returns:
        Extracted text content
    """
    try:
        response = requests.get(url, timeout=REQUEST_TIMEOUT, headers={
            'User-Agent': 'Mozilla/5.0 (compatible; NewsArtVisualsBot/1.0)'
        })
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Remove script and style elements
        for script in soup(["script", "style"]):
            script.decompose()
        
        # Try to find article content in common containers
        article_tags = soup.find_all(['article', 'div'], class_=lambda x: x and any(
            keyword in str(x).lower() for keyword in ['article', 'content', 'story', 'body']
        ))
        
        if article_tags:
            content = ' '.join([tag.get_text(separator=' ', strip=True) for tag in article_tags[:3]])
        else:
            # Fallback: get all paragraph text
            paragraphs = soup.find_all('p')
            content = ' '.join([p.get_text(strip=True) for p in paragraphs[:10]])
        
        return content[:5000]  # Limit content length
    
    except Exception as e:
        print(f"  Error extracting content from {url}: {e}")
        return ""


def parse_article_date(entry) -> datetime:
    """Parse article publication date from feed entry."""
    try:
        if hasattr(entry, 'published_parsed') and entry.published_parsed:
            return datetime(*entry.published_parsed[:6])
        elif hasattr(entry, 'updated_parsed') and entry.updated_parsed:
            return datetime(*entry.updated_parsed[:6])
    except Exception:
        pass
    return datetime.now()


def scrape_source(source: Dict) -> List[Dict]:
    """
    Scrape articles from a single news source.
    
    Args:
        source: Source configuration dict
    
    Returns:
        List of article dicts
    """
    print(f"\nScraping {source['name']}...")
    articles = []
    
    feed = fetch_rss_feed(source['rss_url'])
    if not feed or not hasattr(feed, 'entries'):
        print(f"  Failed to fetch feed")
        return articles
    
    print(f"  Found {len(feed.entries)} entries")
    
    for i, entry in enumerate(feed.entries[:MAX_ARTICLES_PER_SOURCE]):
        try:
            # Extract basic info
            title = entry.get('title', 'No title')
            url = entry.get('link', '')
            
            if not url:
                continue
            
            # Get summary or description
            summary = entry.get('summary', entry.get('description', ''))
            
            # Optional: fetch full article content (can be slow)
            # For demo, we'll use summary instead of full scraping
            content = summary
            
            # Parse date
            published_at = parse_article_date(entry)
            
            article = {
                "title": title,
                "content": content,
                "source": source['name'],
                "url": url,
                "published_at": published_at
            }
            
            articles.append(article)
            
            if (i + 1) % 10 == 0:
                print(f"  Progress: {i+1}/{min(len(feed.entries), MAX_ARTICLES_PER_SOURCE)}")
            
            # Rate limiting
            time.sleep(0.1)
        
        except Exception as e:
            print(f"  Error processing entry: {e}")
            continue
    
    print(f"  ✓ Collected {len(articles)} articles from {source['name']}")
    return articles


def scrape_all_sources() -> List[Dict]:
    """
    Scrape articles from all configured news sources.
    
    Returns:
        List of all scraped article dicts
    """
    print(f"\n{'='*60}")
    print("Starting news scraping from all sources")
    print(f"{'='*60}")
    
    all_articles = []
    sources = get_all_sources()
    
    for source in sources:
        articles = scrape_source(source)
        all_articles.extend(articles)
        time.sleep(1)  # Rate limiting between sources
    
    print(f"\n{'='*60}")
    print(f"Scraping complete! Total articles: {len(all_articles)}")
    print(f"{'='*60}\n")
    
    return all_articles


def scrape_and_process_week(week_id: str = None):
    """
    Scrape articles and process them with NLP pipeline.
    
    Args:
        week_id: Optional week identifier. If None, uses current week.
    
    Returns:
        Dict with processing results
    """
    from app.database.crud import get_week_id_from_date, get_current_week_id
    from app.nlp.processor import process_articles_to_keywords
    
    if not week_id:
        week_id = get_current_week_id()
    
    # Scrape articles
    articles = scrape_all_sources()
    
    if not articles:
        return {"error": "No articles scraped", "week_id": week_id}
    
    # Process with NLP pipeline
    results = process_articles_to_keywords(articles, week_id)
    
    return {
        "week_id": week_id,
        "articles_scraped": len(articles),
        "keywords_extracted": len(results["keywords"]),
        "relationships_found": len(results["relationships"]),
        "articles": articles,  # Include actual articles for database saving
        "data": results
    }


