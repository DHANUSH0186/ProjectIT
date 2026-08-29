import os
from datetime import datetime
from dotenv import load_dotenv
from pymongo import MongoClient

try:
    from motor.motor_asyncio import AsyncIOMotorClient
    HAS_MOTOR = True
except ImportError:
    HAS_MOTOR = False

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
MONGO_DATABASE = os.getenv("MONGO_DATABASE", "log_analyzer_db")

# Sync PyMongo Client & Database
_sync_client = None
_sync_db = None

# Async Motor Client & Database
_async_client = None
_async_db = None


def get_sync_mongo_db():
    """Returns synchronous PyMongo Database connection for log_analyzer_db."""
    global _sync_client, _sync_db
    if _sync_db is None:
        try:
            _sync_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
            _sync_db = _sync_client[MONGO_DATABASE]
        except Exception as e:
            print(f"[MongoDB Notice] Synchronous MongoClient error ({e})")
            return None
    return _sync_db


def get_system_logs_collection():
    """Returns the 'system_logs' collection from log_analyzer_db."""
    db = get_sync_mongo_db()
    if db is not None:
        return db["system_logs"]
    return None


def save_system_log(document: dict) -> dict:
    """Synchronously inserts a unified document into MongoDB 'system_logs' collection."""
    try:
        collection = get_system_logs_collection()
        if collection is None:
            return {"status": "FALLBACK", "message": "MongoDB server unavailable. Data retained locally."}
        
        if "ingested_at" not in document:
            document["ingested_at"] = datetime.utcnow().isoformat()

        res = collection.insert_one(document)
        return {"status": "SUCCESS", "inserted_id": str(res.inserted_id)}
    except Exception as e:
        print(f"[MongoDB Insert Error] {e}")
        return {"status": "ERROR", "message": str(e)}


def get_mongo_db():
    """Returns asynchronous Motor Database connection."""
    global _async_client, _async_db
    if not HAS_MOTOR:
        return None
    if _async_client is None:
        try:
            _async_client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=2000)
            _async_db = _async_client[MONGO_DATABASE]
        except Exception as e:
            print(f"[MongoDB Notice] Async Motor Client error ({e})")
            return None
    return _async_db


async def save_logs_to_mongo(logs: list):
    """Asynchronously bulk insert logs into MongoDB collection."""
    database = get_mongo_db()
    if database is None:
        return {"status": "fallback", "message": "Motor / MongoDB client not initialized or server unavailable."}

    try:
        collection = database["system_logs"]
        result = await collection.insert_many(logs)
        return {"status": "success", "inserted_count": len(result.inserted_ids)}
    except Exception as e:
        return {"status": "error", "message": str(e)}


async def fetch_logs_from_mongo(limit: int = 100):
    """Fetch logs from MongoDB collection."""
    database = get_mongo_db()
    if database is None:
        return []
    try:
        collection = database["system_logs"]
        cursor = collection.find({}, {"_id": 0}).limit(limit)
        return await cursor.to_list(length=limit)
    except Exception as e:
        print(f"[MongoDB Error] {e}")
        return []
