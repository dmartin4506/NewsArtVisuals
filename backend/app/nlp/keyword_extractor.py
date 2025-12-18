"""Keyword extraction using spaCy NER and key phrase extraction."""
import spacy
from typing import List, Dict, Tuple
from collections import Counter
import os

# Load spaCy model (download with: python -m spacy download en_core_web_lg)
SPACY_MODEL = os.getenv("SPACY_MODEL", "en_core_web_lg")

try:
    nlp = spacy.load(SPACY_MODEL)
except OSError:
    print(f"Downloading spaCy model: {SPACY_MODEL}")
    from spacy.cli import download
    download(SPACY_MODEL)
    nlp = spacy.load(SPACY_MODEL)


def extract_named_entities(text: str) -> List[Tuple[str, str]]:
    """
    Extract named entities from text using spaCy.
    
    Returns:
        List of tuples (entity_text, entity_type)
    """
    doc = nlp(text)
    entities = []
    
    for ent in doc.ents:
        # Filter for meaningful entity types
        if ent.label_ in ["PERSON", "ORG", "GPE", "EVENT", "PRODUCT", "LAW", "NORP"]:
            entities.append((ent.text, ent.label_))
    
    return entities


def extract_key_phrases(text: str, min_freq: int = 2) -> List[Tuple[str, str]]:
    """
    Extract key noun phrases from text.
    
    Returns:
        List of tuples (phrase_text, 'PHRASE')
    """
    doc = nlp(text)
    phrases = []
    
    # Extract noun chunks
    for chunk in doc.noun_chunks:
        # Filter out very short phrases and common stopwords
        if len(chunk.text.split()) >= 2 and not chunk.root.is_stop:
            phrases.append(chunk.text.lower())
    
    # Count frequency and filter
    phrase_counts = Counter(phrases)
    key_phrases = [(phrase, "PHRASE") for phrase, count in phrase_counts.items() if count >= min_freq]
    
    return key_phrases[:20]  # Limit to top 20


def extract_keywords_from_articles(articles: List[Dict[str, str]]) -> List[Dict[str, any]]:
    """
    Extract keywords from a list of articles.
    
    Args:
        articles: List of dicts with 'title' and 'content' keys
    
    Returns:
        List of keyword dicts with text, entity_type, and frequency
    """
    all_keywords = []
    
    for article in articles:
        text = f"{article.get('title', '')} {article.get('content', '')}"
        
        # Extract named entities
        entities = extract_named_entities(text)
        all_keywords.extend(entities)
        
        # Extract key phrases
        phrases = extract_key_phrases(text)
        all_keywords.extend(phrases)
    
    # Count frequencies
    keyword_counter = Counter()
    keyword_types = {}
    
    for keyword_text, entity_type in all_keywords:
        keyword_counter[keyword_text] += 1
        if keyword_text not in keyword_types:
            keyword_types[keyword_text] = entity_type
    
    # Create keyword list
    keywords = []
    for keyword_text, frequency in keyword_counter.most_common(50):  # Top 50 keywords
        keywords.append({
            "text": keyword_text,
            "entity_type": keyword_types[keyword_text],
            "frequency": frequency
        })
    
    return keywords


def calculate_tfidf_scores(keywords: List[Dict], total_articles: int) -> List[Dict]:
    """
    Calculate TF-IDF importance scores for keywords.
    
    Args:
        keywords: List of keyword dicts with frequency
        total_articles: Total number of articles
    
    Returns:
        Keywords with added importance_score field
    """
    import math
    
    # Simple TF-IDF approximation
    # TF = frequency in this week
    # IDF = log(total_articles / frequency) - assuming each keyword appears in ~frequency articles
    
    for keyword in keywords:
        tf = keyword["frequency"]
        # Simplified IDF calculation
        idf = math.log(total_articles / max(1, keyword["frequency"])) + 1
        keyword["importance_score"] = min(1.0, (tf * idf) / 20.0)  # Normalize to 0-1
    
    return keywords


