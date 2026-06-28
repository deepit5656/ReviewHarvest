from fastapi import APIRouter, Depends, HTTPException, Query
from backend.models.domain import UserResponse
from backend.api.auth_routes import get_current_user
from backend.database.mongo import get_db
from bson import ObjectId
from typing import List, Dict

router = APIRouter()

@router.get("/")
async def get_datasets(current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    cursor = db["datasets"].find({"user_id": current_user.id}).sort("created_at", -1)
    datasets = await cursor.to_list(length=100)
    for ds in datasets:
        ds["id"] = str(ds["_id"])
        del ds["_id"]
    return datasets

@router.get("/{dataset_id}")
async def get_dataset(dataset_id: str, current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    dataset["id"] = str(dataset["_id"])
    del dataset["_id"]
    return dataset

@router.get("/{dataset_id}/export")
async def export_dataset(
    dataset_id: str, 
    format: str = Query("json", regex="^(json|csv)$"),
    current_user: UserResponse = Depends(get_current_user)
):
    from fastapi.responses import JSONResponse, StreamingResponse
    import io
    import csv

    db = get_db()
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    cursor = db["reviews"].find({"dataset_id": dataset_id}, {"_id": 0, "dataset_id": 0})
    reviews = await cursor.to_list(length=100000)
    
    if format == "json":
        return JSONResponse(content=reviews)
    else:
        output = io.StringIO()
        if reviews:
            writer = csv.DictWriter(output, fieldnames=reviews[0].keys())
            writer.writeheader()
            writer.writerows(reviews)
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]), 
            media_type="text/csv", 
            headers={"Content-Disposition": f"attachment; filename=dataset_{dataset_id}.csv"}
        )

@router.get("/{dataset_id}/reviews")
async def get_dataset_reviews(
    dataset_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=1000),
    current_user: UserResponse = Depends(get_current_user)
):
    db = get_db()
    
    # Verify dataset ownership
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    skip = (page - 1) * limit
    cursor = db["reviews"].find({"dataset_id": dataset_id}).skip(skip).limit(limit)
    reviews = await cursor.to_list(length=limit)
    
    for r in reviews:
        r["id"] = str(r["_id"])
        del r["_id"]
        
    total = await db["reviews"].count_documents({"dataset_id": dataset_id})
    
    return {
        "dataset_name": dataset["name"],
        "reviews": reviews,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }

@router.delete("/{dataset_id}")
async def delete_dataset(dataset_id: str, current_user: UserResponse = Depends(get_current_user)):
    db = get_db()
    dataset = await db["datasets"].find_one({"_id": ObjectId(dataset_id), "user_id": current_user.id})
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    await db["datasets"].delete_one({"_id": ObjectId(dataset_id)})
    await db["reviews"].delete_many({"dataset_id": dataset_id})
    return {"message": "Dataset deleted successfully"}
