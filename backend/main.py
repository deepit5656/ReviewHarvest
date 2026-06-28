from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.utils.config import settings
from backend.database.mongo import connect_to_mongo, close_mongo_connection

app = FastAPI(title=settings.PROJECT_NAME)

# Setup CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()

@app.get("/")
def root():
    return {"message": f"Welcome to {settings.PROJECT_NAME} API"}

# Router inclusions
from backend.api.auth_routes import router as auth_router
from backend.api.scrape_routes import router as scrape_router
from backend.api.dataset_routes import router as dataset_router
from backend.api.export_routes import router as export_router
from backend.api.analytics_routes import router as analytics_router
from backend.api.reviewguard_routes import router as reviewguard_router

app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(scrape_router, prefix="/api/scrape", tags=["scrape"])
app.include_router(dataset_router, prefix="/api/datasets", tags=["datasets"])
app.include_router(export_router, prefix="/api/export", tags=["export"])
app.include_router(analytics_router, prefix="/api/analytics", tags=["analytics"])
app.include_router(reviewguard_router, prefix="/api/reviewguard", tags=["reviewguard"])



