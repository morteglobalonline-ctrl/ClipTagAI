"""Dependency injection for ClipTagAI"""
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Generator

from config import MONGO_URL, DB_NAME
from services.auth_service import AuthService
from services.credit_service import CreditService
from services.job_service import JobService

# Global database client
_client: AsyncIOMotorClient = None
_db: AsyncIOMotorDatabase = None

def get_db_client() -> AsyncIOMotorClient:
    """Get MongoDB client"""
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(MONGO_URL)
    return _client

def get_db() -> AsyncIOMotorDatabase:
    """Get database instance"""
    global _db
    if _db is None:
        client = get_db_client()
        _db = client[DB_NAME]
    return _db

def get_auth_service() -> AuthService:
    """Get authentication service"""
    return AuthService(get_db())

def get_credit_service() -> CreditService:
    """Get credit service"""
    return CreditService(get_db())

def get_job_service() -> JobService:
    """Get job service"""
    return JobService(get_db())

async def close_db_client():
    """Close database client"""
    global _client, _db
    if _client:
        _client.close()
        _client = None
        _db = None
