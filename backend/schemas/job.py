"""Job Schemas for ClipTagAI"""
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class JobLogResponse(BaseModel):
    """Job log entry response"""
    timestamp: datetime
    level: str
    message: str

class JobResponse(BaseModel):
    """Job response"""
    id: str
    project_id: str
    job_type: str
    status: str
    progress: int
    output_data: Dict[str, Any]
    error_message: Optional[str]
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime

class JobDetailResponse(JobResponse):
    """Detailed job response with logs"""
    logs: List[JobLogResponse]
    input_data: Dict[str, Any]

class JobListResponse(BaseModel):
    """Job list response"""
    jobs: List[JobResponse]
    total: int
