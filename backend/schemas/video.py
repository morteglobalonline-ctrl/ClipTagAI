"""Video Schemas for ClipTagAI"""
from pydantic import BaseModel, Field, HttpUrl
from typing import Optional, List
from datetime import datetime

class VideoUploadResponse(BaseModel):
    """Video upload response"""
    id: str
    filename: str
    original_filename: str
    file_url: str
    url: str  # Alias for file_url for frontend compatibility
    file_size: int
    format: str
    mime_type: str
    status: str
    created_at: datetime

class VideoAssetResponse(BaseModel):
    """Video asset response"""
    id: str
    project_id: Optional[str]
    filename: str
    original_filename: str
    file_url: str
    processed_file_url: Optional[str]
    file_size: int
    duration: Optional[float]
    format: str
    width: Optional[int]
    height: Optional[int]
    status: str
    created_at: datetime

class VideoFromUrlRequest(BaseModel):
    """Request to process video from URL"""
    url: str
    project_id: Optional[str] = None

class VideoListResponse(BaseModel):
    """Video list response"""
    videos: List[VideoAssetResponse]
    total: int
