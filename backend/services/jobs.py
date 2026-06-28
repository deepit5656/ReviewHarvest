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
    Manages the lifecycle of scraping jobs as a background task.
    Handles states: Pending -> Running -> Cleaning -> Validating -> Saving -> Completed/Failed
    """
    @staticmethod
    async def update_status(dataset_id: ObjectId, status: str, extra: dict = None):
        db = get_db()
        update_data = {"status": status}
        if extra:
            update_data.update(extra)
            
        await db["datasets"].update_one(
            {"_id": dataset_id},
            {"$set": update_data}
        )
        logger.info(f"Dataset {dataset_id} status updated to: {status}")

    @staticmethod
    async def execute_job(dataset_id: ObjectId, url: str):
        start_time = time.time()
        
        try:
            # 1. Scrape
            await JobQueueService.update_status(dataset_id, "Running")
            scraper = ScraperFactory.get_scraper(url)
            raw_reviews = await scraper.scrape(max_pages=5)
            
            if not raw_reviews:
                raise Exception("No reviews found or scraper blocked.")
            
            # 2. Clean
            await JobQueueService.update_status(dataset_id, "Cleaning")
            cleaned_reviews = DataCleaningPipeline.process_reviews(raw_reviews)
            
            # 3. Data Quality Engine
            await JobQueueService.update_status(dataset_id, "Validating")
            quality_metrics = DataQualityEngine.evaluate_quality(cleaned_reviews)
            
            # 4. Save
            await JobQueueService.update_status(dataset_id, "Saving")
            db = get_db()
            if cleaned_reviews:
                for rev in cleaned_reviews:
                    rev["dataset_id"] = str(dataset_id)
                await db["reviews"].insert_many(cleaned_reviews)
                
            duration = int(time.time() - start_time)
            
            # Transition to Completed with metrics
            await JobQueueService.update_status(
                dataset_id, 
                "Completed",
                {
                    "review_count": len(cleaned_reviews),
                    "duration_seconds": duration,
                    "health_score": quality_metrics["health_score"],
                    "quality_metrics": quality_metrics
                }
            )
            
            # 5. Integration: Notify ReviewGuard
            try:
                import requests
                # Fire and forget webhook
                requests.post(
                    "http://localhost:8001/api/webhook/reviewharvest", 
                    json={"dataset_id": str(dataset_id), "status": "Completed"},
                    timeout=2
                )
                logger.info(f"Notified ReviewGuard for dataset {dataset_id}")
            except Exception as e:
                logger.warning(f"Failed to notify ReviewGuard: {e}")
            
        except Exception as e:
            logger.error(f"Job execution failed for dataset {dataset_id}: {e}")
            duration = int(time.time() - start_time)
            await JobQueueService.update_status(
                dataset_id,
                "Failed",
                {"duration_seconds": duration}
            )
