"""Job Model for ClipTagAI Background Processing"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any, Literal
from datetime import datetime
import uuid
from enum import Enum

class JobType(str, Enum):
    AUTO_CLIP = 'auto_clip'
    SPLIT_SCREEN = 'split_screen'
    TEXT_STORY = 'text_story'
    FACELESS = 'faceless'
    VOICEOVER = 'voiceover'
    TRANSCRIPTION = 'transcription'
    AI_IMAGE = 'ai_image'
    EXPORT = 'export'

class JobStatus(str, Enum):
    QUEUED = 'queued'
    RUNNING = 'running'
    COMPLETED = 'completed'
    FAILED = 'failed'
    CANCELLED = 'cancelled'

class JobLog(BaseModel):
    """Individual job log entry"""
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    level: Literal['info', 'warning', 'error'] = 'info'
    message: str

class Job(BaseModel):
    """Background job model"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    user_id: str
    job_type: JobType
    status: JobStatus = JobStatus.QUEUED
    progress: int = 0  # 0-100
    input_data: Dict[str, Any] = Field(default_factory=dict)
    output_data: Dict[str, Any] = Field(default_factory=dict)
    logs: List[JobLog] = Field(default_factory=list)
    error_message: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    def add_log(self, message: str, level: str = 'info'):
        """Add a log entry"""
        self.logs.append(JobLog(message=message, level=level))
        self.updated_at = datetime.utcnow()
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
        use_enum_values = True
