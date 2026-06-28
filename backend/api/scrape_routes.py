from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from backend.models.domain import UserResponse, DatasetModel
from backend.api.auth_routes import get_current_user
from backend.database.mongo import get_db
from backend.services.jobs import JobQueueService
from datetime import datetime

router = APIRouter()

@router.post("/start")
async def start_scraping(
    url: str, 
    background_tasks: BackgroundTasks,
    current_user: UserResponse = Depends(get_current_user)
):
    db = get_db()
    
    # Dataset Versioning Logic
    # Find the latest dataset for this URL by this user
    latest_dataset = await db["datasets"].find_one(
        {"user_id": current_user.id, "product_url": url},
        sort=[("version", -1)]
    )
    
    version = 1
    parent_id = None
    if latest_dataset:
        version = latest_dataset.get("version", 1) + 1
        parent_id = str(latest_dataset["_id"])
    
    # Create new dataset record
    dataset = DatasetModel(
        user_id=current_user.id,
        name=f"Dataset - {datetime.utcnow().strftime('%Y-%m-%d %H:%M')}",
        source_website="Unknown", # Will be updated by the Scraper later
        product_url=url,
        status="Pending",
        version=version,
        parent_dataset_id=parent_id
    )
    
    result = await db["datasets"].insert_one(dataset.dict(by_alias=True, exclude={"id"}))
    dataset_id = result.inserted_id
    
    # Trigger background task using the JobQueueService
    background_tasks.add_task(JobQueueService.execute_job, dataset_id, url)
    
    return {
        "message": "Scraping job queued successfully", 
        "dataset_id": str(dataset_id),
        "version": version
    }
