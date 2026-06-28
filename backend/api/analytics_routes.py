from fastapi import APIRouter, Depends, HTTPException
from backend.models.domain import UserResponse
from backend.api.auth_routes import get_current_user
from backend.database.mongo import get_db
from bson import ObjectId
from collections import Counter
import re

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

@router.get("/{dataset_id}/rating-distribution")
async def get_rating_distribution(dataset_id: str, current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    # verify ownership
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset: raise HTTPException(status_code=404, detail="Dataset not found")
        
    pipeline = [
        {"$match": {"dataset_id": dataset_id, "rating": {"$ne": None}}},
        {"$group": {"_id": "$rating", "count": {"$sum": 1}}},
        {"$sort": {"_id": -1}}
    ]
    cursor = db["reviews"].aggregate(pipeline)
    results = await cursor.to_list(length=10)
    
    # Format for recharts: [{name: '5 Star', value: 100}, ...]
    distribution = [{"name": f"{int(r['_id'])} Star", "value": r["count"]} for r in results]
    return distribution

@router.get("/{dataset_id}/timeline")
async def get_timeline(dataset_id: str, current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset: raise HTTPException(status_code=404, detail="Dataset not found")
        
    pipeline = [
        {"$match": {"dataset_id": dataset_id, "review_date": {"$ne": None}}},
        {"$group": {
            "_id": {"$substr": ["$review_date", 0, 7]}, # YYYY-MM
            "count": {"$sum": 1},
            "avg_rating": {"$avg": "$rating"}
        }},
        {"$sort": {"_id": 1}}
    ]
    cursor = db["reviews"].aggregate(pipeline)
    results = await cursor.to_list(length=100)
    
    timeline = [{"date": r["_id"], "reviews": r["count"], "rating": round(r["avg_rating"], 2) if r["avg_rating"] else 0} for r in results]
    return timeline

@router.get("/{dataset_id}/words")
async def get_word_frequency(dataset_id: str, current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset: raise HTTPException(status_code=404, detail="Dataset not found")
        
    cursor = db["reviews"].find({"dataset_id": dataset_id, "review_text": {"$ne": None}}, {"review_text": 1})
    reviews = await cursor.to_list(length=5000)
    
    counter = Counter()
    stopwords = {"the", "and", "is", "it", "to", "a", "this", "of", "for", "in", "with", "i", "my", "was", "on", "that"}
    
    for r in reviews:
        text = str(r.get("review_text", "")).lower()
        words = re.findall(r'\b[a-z]{3,}\b', text)
        filtered_words = [w for w in words if w not in stopwords]
        counter.update(filtered_words)
        
    common = counter.most_common(20)
    return [{"word": word, "count": count} for word, count in common]
