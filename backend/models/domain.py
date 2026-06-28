from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId

# Helper for MongoDB ObjectId
class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserInDB(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    email: EmailStr
    name: str
    hashed_password: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    name: str

class Token(BaseModel):
    access_token: str
    token_type: str

class DatasetModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    user_id: str
    name: str
    source_website: str
    product_url: str
    review_count: int = 0
    status: str = "Pending" # Pending, Running, Completed, Failed, Cancelled
    created_at: datetime = Field(default_factory=datetime.utcnow)
    duration_seconds: Optional[int] = None
    
    # Versioning and Quality
    version: int = 1
    parent_dataset_id: Optional[str] = None
    health_score: Optional[float] = None
    quality_metrics: Optional[dict] = None
    
class ReviewModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    dataset_id: str
    product_name: Optional[str]
    brand: Optional[str]
    review_title: Optional[str]
    review_text: Optional[str]
    rating: Optional[float]
    review_date: Optional[str]
    reviewer_name: Optional[str]
    verified_purchase: bool = False
    helpful_votes: int = 0
    review_url: Optional[str]
    language: Optional[str]
