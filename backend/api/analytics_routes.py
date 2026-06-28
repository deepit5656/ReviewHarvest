from fastapi import APIRouter, Depends, HTTPException
from backend.models.domain import UserResponse
from backend.api.auth_routes import get_current_user
from backend.database.mongo import get_db
from bson import ObjectId

router = APIRouter()

@router.get("/{dataset_id}/summary")
async def get_analytics_summary(dataset_id: str, current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    pipeline = [
        {"$match": {"dataset_id": dataset_id}},
        {"$group": {
            "_id": None,
            "avg_rating": {"$avg": "$rating"},
            "total_reviews": {"$sum": 1},
            "verified_count": {"$sum": {"$cond": ["$verified_purchase", 1, 0]}}
        }}
    ]
    
    cursor = db["reviews"].aggregate(pipeline)
    result = await cursor.to_list(length=1)
    
    if not result:
        return {"avg_rating": 0, "total_reviews": 0, "verified_count": 0}
        
    stats = result[0]
    del stats["_id"]
    return stats
