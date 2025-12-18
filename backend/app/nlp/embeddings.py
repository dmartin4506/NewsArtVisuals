"""Generate word embeddings for semantic similarity using sentence-transformers."""
from sentence_transformers import SentenceTransformer
import os
from typing import List, Dict, Tuple
import numpy as np

EMBEDDING_MODEL = os.getenv("SENTENCE_TRANSFORMER_MODEL", "all-MiniLM-L6-v2")

# Load sentence transformer model
try:
    model = SentenceTransformer(EMBEDDING_MODEL)
except Exception as e:
    print(f"Error loading embedding model: {e}")
    model = None


def generate_embedding(text: str) -> List[float]:
    """
    Generate embedding vector for text.
    
    Args:
        text: Input text
    
    Returns:
        384-dimensional embedding vector
    """
    if not model:
        # Return zero vector if model not loaded
        return [0.0] * 384
    
    try:
        embedding = model.encode(text, convert_to_numpy=True)
        return embedding.tolist()
    except Exception as e:
        print(f"Embedding generation error: {e}")
        return [0.0] * 384


def batch_generate_embeddings(texts: List[str]) -> List[List[float]]:
    """
    Generate embeddings for multiple texts in batch (more efficient).
    
    Args:
        texts: List of input texts
    
    Returns:
        List of embedding vectors
    """
    if not model:
        return [[0.0] * 384] * len(texts)
    
    try:
        embeddings = model.encode(texts, convert_to_numpy=True, show_progress_bar=True)
        return embeddings.tolist()
    except Exception as e:
        print(f"Batch embedding error: {e}")
        return [[0.0] * 384] * len(texts)


def cosine_similarity(emb1: List[float], emb2: List[float]) -> float:
    """Calculate cosine similarity between two embeddings."""
    emb1 = np.array(emb1)
    emb2 = np.array(emb2)
    
    dot_product = np.dot(emb1, emb2)
    norm1 = np.linalg.norm(emb1)
    norm2 = np.linalg.norm(emb2)
    
    if norm1 == 0 or norm2 == 0:
        return 0.0
    
    return float(dot_product / (norm1 * norm2))


def calculate_keyword_relationships(
    keywords: List[Dict],
    similarity_threshold: float = 0.3
) -> List[Tuple[int, int, float]]:
    """
    Calculate semantic relationships between keywords based on embeddings.
    
    Args:
        keywords: List of keyword dicts with 'embedding' field
        similarity_threshold: Minimum similarity to create relationship
    
    Returns:
        List of tuples (keyword1_idx, keyword2_idx, strength)
    """
    relationships = []
    n = len(keywords)
    
    print(f"Calculating relationships for {n} keywords...")
    
    for i in range(n):
        for j in range(i + 1, n):
            emb1 = keywords[i].get("embedding", [])
            emb2 = keywords[j].get("embedding", [])
            
            if not emb1 or not emb2:
                continue
            
            similarity = cosine_similarity(emb1, emb2)
            
            if similarity >= similarity_threshold:
                relationships.append((i, j, abs(similarity)))
    
    print(f"  Found {len(relationships)} relationships above threshold {similarity_threshold}")
    return relationships


def add_embeddings_to_keywords(keywords: List[Dict]) -> List[Dict]:
    """
    Add embeddings to keyword dicts.
    
    Args:
        keywords: List of keyword dicts with 'text' field
    
    Returns:
        Keywords with added 'embedding' field
    """
    texts = [kw["text"] for kw in keywords]
    embeddings = batch_generate_embeddings(texts)
    
    for keyword, embedding in zip(keywords, embeddings):
        keyword["embedding"] = embedding
    
    return keywords


