"""User Model for ClipTagAI"""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, Literal
from datetime import datetime
import uuid

PlanType = Literal['free', 'starter', 'pro', 'premium']

class UserCredits(BaseModel):
    """User credits tracking"""
    videos_remaining: int = 3
    export_minutes_remaining: float = 10.0
    voiceover_minutes_remaining: float = 5.0
    ai_images_remaining: int = 10
    last_reset: datetime = Field(default_factory=datetime.utcnow)

class User(BaseModel):
    """User model for API responses"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: Optional[str] = None
    plan: PlanType = 'free'
    credits: UserCredits = Field(default_factory=UserCredits)
    is_active: bool = True
    is_verified: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class UserInDB(User):
    """User model with password hash for database storage"""
    password_hash: str
    
    def to_user(self) -> User:
        """Convert to User model without password"""
        return User(**self.dict(exclude={'password_hash'}))
