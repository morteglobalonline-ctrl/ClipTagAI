"""Project Schemas for ClipTagAI"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from models.project import ProjectType, ProjectStatus

class ProjectCreate(BaseModel):
    """Create project request"""
    name: str = Field(..., min_length=1, max_length=200)
    type: ProjectType
    settings: Optional[Dict[str, Any]] = Field(default_factory=dict)
    input_data: Optional[Dict[str, Any]] = Field(default_factory=dict)

class ProjectUpdate(BaseModel):
    """Update project request"""
    name: Optional[str] = Field(None, max_length=200)
    settings: Optional[Dict[str, Any]] = None
    input_data: Optional[Dict[str, Any]] = None

class ProjectResponse(BaseModel):
    """Project response"""
    id: str
    user_id: str
    name: str
    type: str
    status: str
    settings: Dict[str, Any]
    input_data: Dict[str, Any]
    output_data: Dict[str, Any]
    thumbnail_url: Optional[str]
    duration: Optional[float]
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]

class ProjectListResponse(BaseModel):
    """Paginated project list response"""
    projects: List[ProjectResponse]
    total: int
    page: int
    per_page: int
    total_pages: int
