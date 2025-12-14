"""Videos Router for ClipTagAI"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from typing import List, Optional
from datetime import datetime
import os
import uuid
import aiofiles

from schemas.video import VideoUploadResponse, VideoAssetResponse, VideoFromUrlRequest, VideoListResponse
from models.video_asset import VideoAsset
from models.user import UserInDB
from utils.dependencies import get_db
from utils.security import get_current_active_user
from config import UPLOAD_DIR, ALLOWED_VIDEO_EXTENSIONS, MAX_UPLOAD_SIZE

router = APIRouter(prefix='/videos', tags=['Videos'])

@router.post('/upload', response_model=VideoUploadResponse)
async def upload_video(
    file: UploadFile = File(...),
    project_id: Optional[str] = None,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Upload a video file"""
    # Validate file extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in ALLOWED_VIDEO_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f'Invalid file type. Allowed: {ALLOWED_VIDEO_EXTENSIONS}'
        )
    
    # Generate unique filename
    unique_id = str(uuid.uuid4())
    filename = f'{unique_id}{file_ext}'
    file_path = UPLOAD_DIR / filename
    
    # Save file
    file_size = 0
    try:
        async with aiofiles.open(file_path, 'wb') as out_file:
            while chunk := await file.read(1024 * 1024):  # 1MB chunks
                file_size += len(chunk)
                if file_size > MAX_UPLOAD_SIZE:
                    await out_file.close()
                    os.remove(file_path)
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail=f'File too large. Maximum size: {MAX_UPLOAD_SIZE / (1024*1024)}MB'
                    )
                await out_file.write(chunk)
    except Exception as e:
        if file_path.exists():
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Failed to save file: {str(e)}'
        )
    
    # Create video asset record
    video_asset = VideoAsset(
        user_id=current_user.id,
        project_id=project_id,
        filename=filename,
        original_filename=file.filename,
        file_path=str(file_path),
        file_url=f'/uploads/{filename}',
        file_size=file_size,
        format=file_ext[1:],  # Remove the dot
        mime_type=file.content_type or f'video/{file_ext[1:]}',
        status='uploaded'
    )
    
    await db.video_assets.insert_one(video_asset.dict())
    
    return VideoUploadResponse(
        id=video_asset.id,
        filename=video_asset.filename,
        original_filename=video_asset.original_filename,
        file_url=video_asset.file_url,
        url=video_asset.file_url,  # Alias for frontend compatibility
        file_size=video_asset.file_size,
        format=video_asset.format,
        mime_type=video_asset.mime_type,
        status=video_asset.status,
        created_at=video_asset.created_at
    )

@router.post('/from-url', response_model=VideoAssetResponse)
async def create_from_url(
    request: VideoFromUrlRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Create video asset from URL (for external video sources)"""
    # Create a placeholder video asset for URL-based videos
    video_asset = VideoAsset(
        user_id=current_user.id,
        project_id=request.project_id,
        filename='external_video',
        original_filename=request.url,
        file_path='',
        file_url=request.url,
        file_size=0,
        format='external',
        mime_type='video/mp4',
        status='uploaded'
    )
    
    await db.video_assets.insert_one(video_asset.dict())
    
    return VideoAssetResponse(**video_asset.dict())

@router.get('', response_model=VideoListResponse)
async def list_videos(
    project_id: Optional[str] = None,
    limit: int = Query(50, ge=1, le=100),
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """List user's video assets"""
    query = {'user_id': current_user.id}
    if project_id:
        query['project_id'] = project_id
    
    total = await db.video_assets.count_documents(query)
    cursor = db.video_assets.find(query).sort('created_at', -1).limit(limit)
    
    videos = []
    async for doc in cursor:
        videos.append(VideoAssetResponse(**doc))
    
    return VideoListResponse(videos=videos, total=total)

@router.get('/{video_id}', response_model=VideoAssetResponse)
async def get_video(
    video_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Get a specific video asset"""
    video = await db.video_assets.find_one({
        'id': video_id,
        'user_id': current_user.id
    })
    
    if not video:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Video not found'
        )
    
    return VideoAssetResponse(**video)

@router.delete('/{video_id}')
async def delete_video(
    video_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Delete a video asset"""
    video = await db.video_assets.find_one({
        'id': video_id,
        'user_id': current_user.id
    })
    
    if not video:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Video not found'
        )
    
    # Delete file if exists
    if video.get('file_path') and os.path.exists(video['file_path']):
        os.remove(video['file_path'])
    
    await db.video_assets.delete_one({'id': video_id})
    
    return {'message': 'Video deleted successfully'}
