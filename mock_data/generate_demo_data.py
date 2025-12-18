"""Generate mock news data for 3 weeks with realistic topics and relationships."""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

from datetime import datetime, timedelta
import random
from app.database.connection import get_db_context, init_db
from app.database.crud import (
    create_article, create_keyword, create_relationship,
    create_weekly_snapshot, get_week_id_from_date
)
from app.database.models import Article
import numpy as np

# Mock news sources
SOURCES = ["BBC", "Reuters", "NPR", "Al Jazeera", "The Guardian", "Associated Press"]

# Mock topics with keywords and sentiment bias
TOPICS = {
    "climate_change": {
        "keywords": ["climate", "warming", "emissions", "renewable energy", "carbon", "temperature", "fossil fuels", "sustainability"],
        "sentiment": -0.3,
        "entity_type": "EVENT"
    },
    "politics": {
        "keywords": ["election", "Congress", "Senate", "legislation", "democracy", "president", "policy", "voters"],
        "sentiment": -0.1,
        "entity_type": "EVENT"
    },
    "technology": {
        "keywords": ["AI", "artificial intelligence", "technology", "innovation", "Silicon Valley", "startups", "software", "ChatGPT"],
        "sentiment": 0.4,
        "entity_type": "EVENT"
    },
    "economy": {
        "keywords": ["economy", "inflation", "Federal Reserve", "jobs", "unemployment", "recession", "stock market", "GDP"],
        "sentiment": -0.2,
        "entity_type": "EVENT"
    },
    "health": {
        "keywords": ["healthcare", "medical", "vaccine", "hospital", "patients", "disease", "treatment", "research"],
        "sentiment": 0.2,
        "entity_type": "EVENT"
    }
}

# Emerging topics for specific weeks
EMERGING_TOPICS = {
    0: {  # Week 1
        "keywords": ["earthquake", "disaster relief", "rescue operations"],
        "sentiment": -0.7,
        "entity_type": "EVENT",
        "frequency_boost": 3
    },
    1: {  # Week 2
        "keywords": ["peace talks", "diplomatic summit", "international relations"],
        "sentiment": 0.5,
        "entity_type": "EVENT",
        "frequency_boost": 2
    },
    2: {  # Week 3
        "keywords": ["space mission", "NASA", "Mars exploration"],
        "sentiment": 0.8,
        "entity_type": "EVENT",
        "frequency_boost": 2
    }
}

# Named entities
ENTITIES = {
    "PERSON": ["President Biden", "Xi Jinping", "Emmanuel Macron", "Elon Musk", "Bill Gates"],
    "ORG": ["United Nations", "WHO", "Microsoft", "Tesla", "OpenAI"],
    "GPE": ["United States", "China", "Europe", "Russia", "India"]
}


def generate_article_title(keywords, source):
    """Generate a realistic article title."""
    templates = [
        f"{random.choice(keywords).title()}: {source} Reports New Developments",
        f"Analysis: How {random.choice(keywords).title()} Impacts Global {random.choice(['Economy', 'Politics', 'Society'])}",
        f"{random.choice(keywords).title()} Continues to Shape {random.choice(['Policy', 'Markets', 'Future'])}",
        f"Experts Discuss {random.choice(keywords).title()} at International Summit",
        f"{source}: Latest Updates on {random.choice(keywords).title()}"
    ]
    return random.choice(templates)


def generate_article_content(keywords):
    """Generate mock article content."""
    return f"This is a mock article discussing {', '.join(random.sample(keywords, min(3, len(keywords))))}. " * 10


def generate_embedding(dim=384):
    """Generate a random embedding vector."""
    vec = np.random.randn(dim)
    return (vec / np.linalg.norm(vec)).tolist()


def calculate_similarity(emb1, emb2):
    """Calculate cosine similarity between two embeddings."""
    return float(np.dot(emb1, emb2))


def generate_mock_data():
    """Generate 3 weeks of mock news data."""
    print("Initializing database...")
    init_db()
    
    # Generate data for 3 weeks (current week and 2 previous)
    base_date = datetime.now()
    
    with get_db_context() as db:
        for week_offset in range(3):
            week_date = base_date - timedelta(weeks=2-week_offset)
            week_id = get_week_id_from_date(week_date)
            
            print(f"\nGenerating data for {week_id}...")
            
            all_keywords = []
            keyword_embeddings = {}
            
            # Generate articles for persistent topics
            for topic_name, topic_data in TOPICS.items():
                num_articles = random.randint(5, 12)
                
                for _ in range(num_articles):
                    # Create article
                    article_data = {
                        "title": generate_article_title(topic_data["keywords"], random.choice(SOURCES)),
                        "content": generate_article_content(topic_data["keywords"]),
                        "source": random.choice(SOURCES),
                        "url": f"https://news.example.com/{week_id}/{topic_name}/{random.randint(1000, 9999)}",
                        "published_at": week_date - timedelta(days=random.randint(0, 6)),
                        "week_id": week_id
                    }
                    create_article(db, article_data)
                
                # Extract keywords from this topic
                for keyword_text in topic_data["keywords"]:
                    frequency = random.randint(5, 20)
                    sentiment_variation = random.uniform(-0.2, 0.2)
                    
                    embedding = generate_embedding()
                    keyword_embeddings[keyword_text] = embedding
                    
                    keyword_data = {
                        "text": keyword_text,
                        "week_id": week_id,
                        "frequency": frequency,
                        "avg_sentiment": max(-1, min(1, topic_data["sentiment"] + sentiment_variation)),
                        "importance_score": min(1.0, frequency / 20.0),
                        "entity_type": topic_data["entity_type"],
                        "embedding": embedding
                    }
                    keyword_obj = create_keyword(db, keyword_data)
                    all_keywords.append(keyword_obj)
            
            # Add emerging topics for this week
            if week_offset in EMERGING_TOPICS:
                emerging = EMERGING_TOPICS[week_offset]
                for keyword_text in emerging["keywords"]:
                    frequency = random.randint(10, 25) * emerging["frequency_boost"]
                    
                    embedding = generate_embedding()
                    keyword_embeddings[keyword_text] = embedding
                    
                    keyword_data = {
                        "text": keyword_text,
                        "week_id": week_id,
                        "frequency": frequency,
                        "avg_sentiment": emerging["sentiment"],
                        "importance_score": min(1.0, frequency / 20.0),
                        "entity_type": emerging["entity_type"],
                        "embedding": embedding
                    }
                    keyword_obj = create_keyword(db, keyword_data)
                    all_keywords.append(keyword_obj)
            
            # Add named entities
            for entity_type, entity_names in ENTITIES.items():
                for entity_name in random.sample(entity_names, random.randint(2, 4)):
                    frequency = random.randint(3, 15)
                    
                    embedding = generate_embedding()
                    keyword_embeddings[entity_name] = embedding
                    
                    keyword_data = {
                        "text": entity_name,
                        "week_id": week_id,
                        "frequency": frequency,
                        "avg_sentiment": random.uniform(-0.3, 0.3),
                        "importance_score": min(1.0, frequency / 20.0),
                        "entity_type": entity_type,
                        "embedding": embedding
                    }
                    keyword_obj = create_keyword(db, keyword_data)
                    all_keywords.append(keyword_obj)
            
            print(f"  Created {len(all_keywords)} keywords")
            
            # Generate relationships between keywords based on semantic similarity
            relationships_created = 0
            for i, kw1 in enumerate(all_keywords):
                # Create 3-5 relationships per keyword
                num_relationships = random.randint(3, 5)
                potential_partners = [kw for kw in all_keywords if kw.id != kw1.id]
                
                for kw2 in random.sample(potential_partners, min(num_relationships, len(potential_partners))):
                    # Calculate similarity based on embeddings
                    similarity = calculate_similarity(
                        keyword_embeddings[kw1.text],
                        keyword_embeddings[kw2.text]
                    )
                    
                    # Only create relationship if similarity is above threshold
                    strength = abs(similarity)
                    if strength > 0.1:
                        # Check if relationship already exists (avoid duplicates)
                        relationship_data = {
                            "keyword_1_id": kw1.id,
                            "keyword_2_id": kw2.id,
                            "strength": min(strength, 1.0),
                            "week_id": week_id
                        }
                        create_relationship(db, relationship_data)
                        relationships_created += 1
            
            print(f"  Created {relationships_created} keyword relationships")
            
            # Create weekly snapshot
            snapshot_data = {
                "week_id": week_id,
                "article_count": len(db.query(Article).filter(Article.week_id == week_id).all()),
                "keyword_count": len(all_keywords),
                "processed_at": datetime.now()
            }
            create_weekly_snapshot(db, snapshot_data)
            
            print(f"  ✓ Week {week_id} complete!")
    
    print("\n" + "="*50)
    print("Mock data generation complete!")
    print("="*50)
    print("You can now start the backend and query the API.")


if __name__ == "__main__":
    generate_mock_data()


