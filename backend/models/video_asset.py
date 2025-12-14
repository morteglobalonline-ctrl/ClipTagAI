"""VideoAsset Model for ClipTagAI"""
from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime
import uuid

class VideoAsset(BaseModel):
    """Video asset model for uploaded and processed videos"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: Optional[str] = None
    user_id: str
    filename: str
    original_filename: str
    file_path: str
    file_url: str
    processed_file_url: Optional[str] = None
    file_size: int  # in bytes
    duration: Optional[float] = None  # in seconds
    format: str  # mp4, mov, etc.
    width: Optional[int] = None
    height: Optional[int] = None
    mime_type: str
    status: Literal['uploading', 'uploaded', 'processing', 'processed', 'failed'] = 'uploaded'
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
