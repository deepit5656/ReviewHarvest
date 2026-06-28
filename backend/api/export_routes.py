from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from backend.models.domain import UserResponse
from backend.api.auth_routes import get_current_user
from backend.database.mongo import get_db
from bson import ObjectId
import pandas as pd
import io

router = APIRouter()

@router.get("/{dataset_id}/csv")
async def export_csv(dataset_id: str, current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    cursor = db["reviews"].find({"dataset_id": dataset_id}, {"_id": 0, "dataset_id": 0})
    reviews = await cursor.to_list(length=None)
    
    if not reviews:
        raise HTTPException(status_code=404, detail="No reviews found for export")
        
    df = pd.DataFrame(reviews)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    
    response = StreamingResponse(iter([stream.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = f"attachment; filename=dataset_{dataset_id}.csv"
    return response

@router.get("/{dataset_id}/json")
async def export_json(dataset_id: str, current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    cursor = db["reviews"].find({"dataset_id": dataset_id}, {"_id": 0, "dataset_id": 0})
    reviews = await cursor.to_list(length=None)
    
    return reviews
