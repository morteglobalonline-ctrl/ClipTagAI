"""Tool Schemas for ClipTagAI"""
from pydantic import BaseModel, Field
from typing import Optional, List, Literal, Dict, Any

# Auto Clip Tool
class AutoClipRequest(BaseModel):
    """Auto clip request"""
    video_url: Optional[str] = None
    video_id: Optional[str] = None
    clip_duration_min: int = Field(default=10, ge=5, le=60)  # min clip length
    clip_duration_max: int = Field(default=30, ge=10, le=90)  # max clip length
    num_clips: int = Field(default=5, ge=1, le=15)
    ai_enhancement: bool = False  # Coming soon
    add_captions: bool = False  # Coming soon
    
class AutoClipResponse(BaseModel):
    """Auto clip response"""
    project_id: str
    job_id: str
    status: str
    message: str

# Split Screen Tool
class SplitScreenRequest(BaseModel):
    """Split screen request"""
    layout: Literal['top_bottom', 'left_right', 'picture_in_picture'] = 'top_bottom'
    top_video_url: Optional[str] = None
    top_video_id: Optional[str] = None
    bottom_video_url: Optional[str] = None
    bottom_video_id: Optional[str] = None
    
class SplitScreenResponse(BaseModel):
    """Split screen response"""
    project_id: str
    job_id: str
    status: str
    message: str

# Text Story Tool
class TextStoryRequest(BaseModel):
    """Text story request"""
    script: str = Field(..., min_length=10, max_length=10000)
    voice_id: str = 'emma'
    background_video: str = 'minecraft'
    music_track: Optional[str] = None
    
class TextStoryResponse(BaseModel):
    """Text story response"""
    project_id: str
    job_id: str
    status: str
    message: str

# Faceless Video Tool
class FacelessVideoRequest(BaseModel):
    """Faceless video request"""
    script: str = Field(..., min_length=10, max_length=10000)
    style: Literal['cinematic', 'cartoon', 'documentary', 'horror'] = 'cinematic'
    voice_id: str = 'emma'
    
class FacelessVideoResponse(BaseModel):
    """Faceless video response"""
    project_id: str
    job_id: str
    status: str
    message: str

# Voiceover Tool
class VoiceoverRequest(BaseModel):
    """Voiceover request"""
    text: str = Field(..., min_length=1, max_length=2000)
    language: str = Field(default='en', description="Language code: en, tr, es, fr, de")
    gender: str = Field(default='default', description="Voice gender: default, male, female")
    
class VoiceoverResponse(BaseModel):
    """Voiceover response"""
    project_id: str
    job_id: str
    status: str
    message: str

# Transcription Tool
class TranscriptionRequest(BaseModel):
    """Transcription request"""
    video_url: str = Field(..., description="URL of video/audio to transcribe")
    language: Optional[str] = Field(default=None, description="Language code (auto-detect if not provided)")
    
class TranscriptionResponse(BaseModel):
    """Transcription response"""
    project_id: str
    job_id: str
    status: str
    message: str

# AI Images Tool
class AIImageRequest(BaseModel):
    """AI image generation request"""
    prompt: str = Field(..., min_length=5, max_length=1000)
    style: Literal['photorealistic', 'cartoon', 'anime', 'cinematic', 'digital_art', '3d_render'] = 'photorealistic'
    num_images: int = Field(default=4, ge=1, le=8)
    
class AIImageResponse(BaseModel):
    """AI image response"""
    project_id: str
    job_id: str
    status: str
    message: str

# Export Tool
class ExportRequest(BaseModel):
    """Export request"""
    project_id: str
    format: Literal['mp4', 'mov', 'webm'] = 'mp4'
    quality: Literal['720p', '1080p', '4k'] = '1080p'
    platform: Optional[Literal['youtube', 'tiktok', 'instagram', 'facebook']] = None
    
class ExportResponse(BaseModel):
    """Export response"""
    project_id: str
    job_id: str
    status: str
    message: str
    credits_used: int
