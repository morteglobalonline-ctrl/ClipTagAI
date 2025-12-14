"""
Ingest Router for ClipTagAI
Handles media ingestion from various sources (YouTube, etc.)
"""
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field, validator
import re

from services.youtube_service import youtube_service, is_youtube_url

router = APIRouter(prefix='/ingest', tags=['Ingest'])


class YouTubeIngestRequest(BaseModel):
    """Request to ingest a YouTube video"""
    url: str = Field(..., description="YouTube video URL")
    
    @validator('url')
    def validate_youtube_url(cls, v):
        if not is_youtube_url(v):
            raise ValueError('Invalid YouTube URL. Must be a youtube.com or youtu.be URL')
        return v


class YouTubeIngestResponse(BaseModel):
    """Response from YouTube ingestion"""
    media_url: str
    duration_sec: float
    filename: str
    title: str
    file_size: int


@router.post('/youtube', response_model=YouTubeIngestResponse)
async def ingest_youtube(
    request: YouTubeIngestRequest
):
    """
    Download a YouTube video for processing.
    
    - Validates YouTube URL
    - Downloads video (max 20 minutes)
    - Returns local media URL for tool processing
    
    Note: YouTube downloads may be restricted in some environments.
    """
    success, result, error = await youtube_service.download_video(request.url)
    
    if not success:
        # Check if it's a YouTube restriction issue
        if '403' in error or 'Forbidden' in error or 'blocked' in error.lower():
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="YouTube download is temporarily unavailable. This can happen due to platform restrictions. Please try using a direct video URL (MP4) instead."
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error
        )
    
    return YouTubeIngestResponse(
        media_url=result['media_url'],
        duration_sec=result['duration_sec'],
        filename=result['filename'],
        title=result['title'],
        file_size=result['file_size']
    )


@router.post('/youtube/info')
async def get_youtube_info(
    request: YouTubeIngestRequest
):
    """
    Get YouTube video info without downloading.
    Useful for checking duration before committing to download.
    """
    success, info, error = await youtube_service.get_video_info(request.url)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error
        )
    
    return {
        'title': info.get('title', 'Unknown'),
        'duration_sec': info.get('duration', 0),
        'thumbnail': info.get('thumbnail'),
        'uploader': info.get('uploader'),
        'view_count': info.get('view_count'),
        'is_valid': True
    }
