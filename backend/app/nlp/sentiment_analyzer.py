"""Sentiment analysis using Hugging Face transformers."""
from transformers import pipeline
import os
from typing import List, Dict
import torch

# Use CPU or GPU
device = 0 if torch.cuda.is_available() else -1

SENTIMENT_MODEL = os.getenv("SENTIMENT_MODEL", "distilbert-base-uncased-finetuned-sst-2-english")

# Initialize sentiment analysis pipeline
try:
    sentiment_analyzer = pipeline(
        "sentiment-analysis",
        model=SENTIMENT_MODEL,
        device=device,
        max_length=512,
        truncation=True
    )
except Exception as e:
    print(f"Error loading sentiment model: {e}")
    sentiment_analyzer = None


def analyze_sentiment(text: str) -> float:
    """
    Analyze sentiment of text.
    
    Args:
        text: Input text to analyze
    
    Returns:
        Sentiment score from -1 (negative) to 1 (positive)
    """
    if not sentiment_analyzer:
        return 0.0
    
    try:
        # Truncate text to avoid memory issues
        text = text[:512]
        
        result = sentiment_analyzer(text)[0]
        label = result['label']
        score = result['score']
        
        # Convert to -1 to 1 scale
        if label == 'POSITIVE':
            return score
        else:
            return -score
    except Exception as e:
        print(f"Sentiment analysis error: {e}")
        return 0.0


def analyze_keyword_sentiment(keyword: str, articles: List[Dict[str, str]]) -> float:
    """
    Analyze sentiment for a keyword across multiple articles.
    
    Args:
        keyword: The keyword to analyze
        articles: List of article dicts with 'title' and 'content'
    
    Returns:
        Average sentiment score for the keyword
    """
    sentiments = []
    keyword_lower = keyword.lower()
    
    for article in articles:
        text = f"{article.get('title', '')} {article.get('content', '')}"
        
        # Check if keyword appears in article
        if keyword_lower in text.lower():
            # Extract context around keyword (±100 characters)
            idx = text.lower().find(keyword_lower)
            if idx != -1:
                start = max(0, idx - 100)
                end = min(len(text), idx + len(keyword) + 100)
                context = text[start:end]
                
                sentiment = analyze_sentiment(context)
                sentiments.append(sentiment)
    
    # Return average sentiment
    if sentiments:
        return sum(sentiments) / len(sentiments)
    return 0.0


def batch_analyze_keywords(keywords: List[Dict], articles: List[Dict[str, str]]) -> List[Dict]:
    """
    Analyze sentiment for multiple keywords in batch.
    
    Args:
        keywords: List of keyword dicts
        articles: List of article dicts
    
    Returns:
        Keywords with added avg_sentiment field
    """
    print(f"Analyzing sentiment for {len(keywords)} keywords...")
    
    for i, keyword in enumerate(keywords):
        if (i + 1) % 10 == 0:
            print(f"  Progress: {i+1}/{len(keywords)}")
        
        keyword["avg_sentiment"] = analyze_keyword_sentiment(keyword["text"], articles)
    
    return keywords


