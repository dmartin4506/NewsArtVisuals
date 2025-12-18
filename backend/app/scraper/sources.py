"""News source configurations for RSS scraping."""
from typing import List, Dict


def get_all_sources() -> List[Dict[str, str]]:
    """
    Get list of all configured news sources with RSS feeds.
    
    Returns:
        List of source configuration dicts with name and rss_url
    """
    return [
        {
            "name": "BBC News",
            "rss_url": "http://feeds.bbci.co.uk/news/world/rss.xml"
        },
        {
            "name": "Reuters",
            "rss_url": "https://www.reutersagency.com/feed/?taxonomy=best-topics&post_type=best"
        },
        {
            "name": "NPR News",
            "rss_url": "https://feeds.npr.org/1001/rss.xml"
        },
        {
            "name": "Al Jazeera",
            "rss_url": "https://www.aljazeera.com/xml/rss/all.xml"
        },
        {
            "name": "The Guardian",
            "rss_url": "https://www.theguardian.com/world/rss"
        },
        {
            "name": "Associated Press",
            "rss_url": "https://feedx.net/rss/ap.xml"
        },
        {
            "name": "CNN Top Stories",
            "rss_url": "http://rss.cnn.com/rss/cnn_topstories.rss"
        }
    ]


def get_source_by_name(name: str) -> Dict[str, str]:
    """
    Get source configuration by name.
    
    Args:
        name: Source name
    
    Returns:
        Source configuration dict
    
    Raises:
        ValueError: If source not found
    """
    sources = get_all_sources()
    for source in sources:
        if source["name"].lower() == name.lower():
            return source
    raise ValueError(f"Source '{name}' not found")

