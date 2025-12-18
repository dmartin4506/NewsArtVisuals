"""Orchestrate the full NLP pipeline from articles to keywords with relationships."""
from typing import List, Dict
from app.nlp.keyword_extractor import extract_keywords_from_articles, calculate_tfidf_scores
from app.nlp.sentiment_analyzer import batch_analyze_keywords
from app.nlp.embeddings import add_embeddings_to_keywords, calculate_keyword_relationships


def process_articles_to_keywords(
    articles: List[Dict[str, str]],
    week_id: str
) -> Dict[str, any]:
    """
    Full NLP pipeline: articles → keywords with sentiment, embeddings, and relationships.
    
    Args:
        articles: List of article dicts with 'title' and 'content'
        week_id: Week identifier (e.g., '2025-W50')
    
    Returns:
        Dict with 'keywords' and 'relationships' lists
    """
    print(f"\n{'='*60}")
    print(f"Processing {len(articles)} articles for {week_id}")
    print(f"{'='*60}\n")
    
    # Step 1: Extract keywords
    print("Step 1: Extracting keywords...")
    keywords = extract_keywords_from_articles(articles)
    print(f"  ✓ Extracted {len(keywords)} keywords\n")
    
    # Step 2: Calculate TF-IDF scores
    print("Step 2: Calculating importance scores...")
    keywords = calculate_tfidf_scores(keywords, len(articles))
    print(f"  ✓ Calculated importance scores\n")
    
    # Step 3: Analyze sentiment
    print("Step 3: Analyzing sentiment...")
    keywords = batch_analyze_keywords(keywords, articles)
    print(f"  ✓ Sentiment analysis complete\n")
    
    # Step 4: Generate embeddings
    print("Step 4: Generating embeddings...")
    keywords = add_embeddings_to_keywords(keywords)
    print(f"  ✓ Generated embeddings\n")
    
    # Step 5: Calculate relationships
    print("Step 5: Calculating semantic relationships...")
    relationship_tuples = calculate_keyword_relationships(keywords, similarity_threshold=0.3)
    print(f"  ✓ Found {len(relationship_tuples)} relationships\n")
    
    # Format relationships
    relationships = []
    for i, j, strength in relationship_tuples:
        relationships.append({
            "keyword_1_text": keywords[i]["text"],
            "keyword_2_text": keywords[j]["text"],
            "strength": strength
        })
    
    # Add week_id to keywords
    for keyword in keywords:
        keyword["week_id"] = week_id
    
    print(f"{'='*60}")
    print(f"Processing complete!")
    print(f"{'='*60}\n")
    
    return {
        "keywords": keywords,
        "relationships": relationships
    }


