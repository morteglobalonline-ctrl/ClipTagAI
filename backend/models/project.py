"""Project Model for ClipTagAI"""
from pydantic import BaseModel, Field
from typing import Optional, Literal, Dict, Any, List
from datetime import datetime
import uuid
from enum import Enum

class ProjectType(str, Enum):
    AUTO_CLIP = 'auto_clip'
    SPLIT_SCREEN = 'split_screen'
    TEXT_STORY = 'text_story'
    FACELESS = 'faceless'
    VOICEOVER = 'voiceover'
    TRANSCRIPTION = 'transcription'
    AI_IMAGES = 'ai_images'
    VIDEO_RANKING = 'video_ranking'
    EDIT_VIDEO = 'edit_video'

class ProjectStatus(str, Enum):
    DRAFT = 'draft'
    PROCESSING = 'processing'
    COMPLETED = 'completed'
    FAILED = 'failed'

class Project(BaseModel):
    """Project model"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    type: ProjectType
    status: ProjectStatus = ProjectStatus.DRAFT
    settings: Dict[str, Any] = Field(default_factory=dict)
    input_data: Dict[str, Any] = Field(default_factory=dict)
    output_data: Dict[str, Any] = Field(default_factory=dict)
    thumbnail_url: Optional[str] = None
    duration: Optional[float] = None  # in seconds
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
        use_enum_values = True
