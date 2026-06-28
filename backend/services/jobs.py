from backend.database.mongo import get_db
from backend.scraper.factory import ScraperFactory
from backend.services.cleaning import DataCleaningPipeline
from backend.services.quality import DataQualityEngine
from bson import ObjectId
import time
from backend.utils.logger import setup_logger

logger = setup_logger(__name__)

class JobQueueService:
    """
    Manages the lifecycle of scraping jobs.
    Handles states: Pending -> Running -> Completed/Failed
    """
    @staticmethod
    async def execute_job(dataset_id: ObjectId, url: str):
        db = get_db()
        start_time = time.time()
        
        try:
            # Transition to Running
            await db["datasets"].update_one(
                {"_id": dataset_id},
                {"$set": {"status": "Running"}}
            )
            
            # 1. Scrape
            scraper = ScraperFactory.get_scraper(url)
            raw_reviews = await scraper.scrape(max_pages=5)
            
            # 2. Clean
            cleaned_reviews = DataCleaningPipeline.process_reviews(raw_reviews)
            
            # 3. Data Quality Engine
            quality_metrics = DataQualityEngine.evaluate_quality(cleaned_reviews)
            
            # 4. Save
            if cleaned_reviews:
                for rev in cleaned_reviews:
                    rev["dataset_id"] = str(dataset_id)
                await db["reviews"].insert_many(cleaned_reviews)
                
            duration = int(time.time() - start_time)
            
            # Transition to Completed with metrics
            await db["datasets"].update_one(
                {"_id": dataset_id},
                {"$set": {
                    "status": "Completed", 
                    "review_count": len(cleaned_reviews),
                    "duration_seconds": duration,
                    "health_score": quality_metrics["health_score"],
                    "quality_metrics": quality_metrics
                }}
            )
            
        except Exception as e:
            logger.error(f"Job execution failed for dataset {dataset_id}: {e}")
            duration = int(time.time() - start_time)
            await db["datasets"].update_one(
                {"_id": dataset_id},
                {"$set": {
                    "status": "Failed",
                    "duration_seconds": duration
                }}
            )
