"""Scheduled jobs for weekly news scraping."""
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from app.scraper.feed_collector import scrape_and_process_week
from app.database.connection import get_db_context
from app.database.crud import (
    create_article, create_keyword, create_relationship,
    create_weekly_snapshot, get_article_by_url, get_keyword_by_text_and_week
)
import os

SCRAPE_SCHEDULE = os.getenv("SCRAPE_SCHEDULE", "0 0 * * 0")  # Every Sunday at midnight

scheduler = BackgroundScheduler()


def weekly_scrape_job():
    """Job to scrape and process news weekly."""
    print("\n" + "="*60)
    print("SCHEDULED JOB: Weekly news scrape starting...")
    print("="*60 + "\n")
    
    try:
        # Scrape and process
        results = scrape_and_process_week()
        
        if "error" in results:
            print(f"Error in scraping: {results['error']}")
            return
        
        week_id = results["week_id"]
        
        # Save to database
        with get_db_context() as db:
            # Save articles
            for article_data in results.get("articles", []):
                # Check if article already exists
                existing = get_article_by_url(db, article_data["url"])
                if not existing:
                    article_data["week_id"] = week_id
                    create_article(db, article_data)
            
            # Save keywords
            keyword_map = {}  # Map text to ID for relationships
            for keyword_data in results["data"]["keywords"]:
                # Check if keyword already exists
                existing = get_keyword_by_text_and_week(db, keyword_data["text"], week_id)
                if existing:
                    keyword_map[keyword_data["text"]] = existing.id
                else:
                    keyword = create_keyword(db, keyword_data)
                    keyword_map[keyword_data["text"]] = keyword.id
            
            # Save relationships
            for rel in results["data"]["relationships"]:
                kw1_id = keyword_map.get(rel["keyword_1_text"])
                kw2_id = keyword_map.get(rel["keyword_2_text"])
                
                if kw1_id and kw2_id:
                    relationship_data = {
                        "keyword_1_id": kw1_id,
                        "keyword_2_id": kw2_id,
                        "strength": rel["strength"],
                        "week_id": week_id
                    }
                    create_relationship(db, relationship_data)
            
            # Create snapshot
            snapshot_data = {
                "week_id": week_id,
                "article_count": results["articles_scraped"],
                "keyword_count": results["keywords_extracted"]
            }
            create_weekly_snapshot(db, snapshot_data)
        
        print(f"\n✓ Weekly scrape job completed successfully for {week_id}")
        
    except Exception as e:
        print(f"\n✗ Error in weekly scrape job: {e}")
        import traceback
        traceback.print_exc()


def start_scheduler():
    """Start the background scheduler."""
    # Parse cron expression from env
    cron_parts = SCRAPE_SCHEDULE.split()
    
    if len(cron_parts) == 5:
        minute, hour, day, month, day_of_week = cron_parts
        
        trigger = CronTrigger(
            minute=minute,
            hour=hour,
            day=day,
            month=month,
            day_of_week=day_of_week
        )
        
        scheduler.add_job(
            weekly_scrape_job,
            trigger=trigger,
            id='weekly_scrape',
            name='Weekly news scraping job',
            replace_existing=True
        )
        
        scheduler.start()
        print(f"✓ Scheduler started with cron: {SCRAPE_SCHEDULE}")
    else:
        print(f"✗ Invalid cron expression: {SCRAPE_SCHEDULE}")


def stop_scheduler():
    """Stop the background scheduler."""
    scheduler.shutdown()
    print("✓ Scheduler stopped")


