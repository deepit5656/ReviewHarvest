from motor.motor_asyncio import AsyncIOMotorClient
from backend.utils.config import settings
from backend.utils.logger import setup_logger

logger = setup_logger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db = None

db = Database()

async def connect_to_mongo():
    db.client = AsyncIOMotorClient(settings.MONGODB_URL)
    db.db = db.client[settings.DATABASE_NAME]
    
    # Create indexes for performance
    await db.db["datasets"].create_index("user_id")
    await db.db["reviews"].create_index("dataset_id")
    
    logger.info("Connected to MongoDB and created indexes!")

async def close_mongo_connection():
    if db.client:
        db.client.close()
        logger.info("Closed MongoDB connection.")

def get_db():
    return db.db
