"""Tools Router for ClipTagAI"""
from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any

from schemas.tool import (
    AutoClipRequest, AutoClipResponse,
    SplitScreenRequest, SplitScreenResponse,
    TextStoryRequest, TextStoryResponse,
    FacelessVideoRequest, FacelessVideoResponse,
    VoiceoverRequest, VoiceoverResponse,
    TranscriptionRequest, TranscriptionResponse,
    AIImageRequest, AIImageResponse,
    ExportRequest, ExportResponse
)
from models.project import Project, ProjectType
from models.job import JobType
from models.user import UserInDB
from services.job_service import JobService
from services.credit_service import CreditService
from utils.dependencies import get_db, get_job_service, get_credit_service
from utils.security import get_current_active_user

router = APIRouter(prefix='/tools', tags=['Tools'])


@router.post('/auto-clip', response_model=AutoClipResponse)
async def create_auto_clip(
    request: AutoClipRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    credit_service: CreditService = Depends(get_credit_service),
    db = Depends(get_db)
):
    """Create auto-clip job to extract viral clips from video"""
    # Check credits
    success, message = await credit_service.use_video_credit(current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=message
        )
    
    # Create project
    project = Project(
        user_id=current_user.id,
        name=f'Auto Clip - {request.num_clips} clips',
        type=ProjectType.AUTO_CLIP,
        input_data=request.dict()
    )
    await db.projects.insert_one(project.dict())
    
    # Create job
    job = await job_service.create_job(
        project_id=project.id,
        user_id=current_user.id,
        job_type=JobType.AUTO_CLIP,
        input_data=request.dict()
    )
    
    return AutoClipResponse(
        project_id=project.id,
        job_id=job.id,
        status='queued',
        message=f'Auto-clip job created. Generating {request.num_clips} clips.'
    )


@router.post('/split-screen', response_model=SplitScreenResponse)
async def create_split_screen(
    request: SplitScreenRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    credit_service: CreditService = Depends(get_credit_service),
    db = Depends(get_db)
):
    """Create split-screen video"""
    # Check credits
    success, message = await credit_service.use_video_credit(current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=message
        )
    
    # Create project
    project = Project(
        user_id=current_user.id,
        name=f'Split Screen - {request.layout}',
        type=ProjectType.SPLIT_SCREEN,
        input_data=request.dict()
    )
    await db.projects.insert_one(project.dict())
    
    # Create job
    job = await job_service.create_job(
        project_id=project.id,
        user_id=current_user.id,
        job_type=JobType.SPLIT_SCREEN,
        input_data=request.dict()
    )
    
    return SplitScreenResponse(
        project_id=project.id,
        job_id=job.id,
        status='queued',
        message=f'Split-screen job created with {request.layout} layout.'
    )


@router.post('/transcription', response_model=TranscriptionResponse)
async def create_transcription(
    request: TranscriptionRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    db = Depends(get_db)
):
    """
    Transcribe video/audio to text with timestamps.
    
    Returns:
        - Timestamped transcript segments
        - SRT file for download
        - Plain text file for download
    
    Limits:
        - Max video duration: 10 minutes
    """
    # Validate URL
    if not request.video_url:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Video URL is required"
        )
    
    # Create project
    project = Project(
        user_id=current_user.id,
        name=f'Transcription - {request.video_url[:40]}...',
        type=ProjectType.TRANSCRIPTION,
        input_data=request.dict()
    )
    await db.projects.insert_one(project.dict())
    
    # Create job
    job = await job_service.create_job(
        project_id=project.id,
        user_id=current_user.id,
        job_type=JobType.TRANSCRIPTION,
        input_data=request.dict()
    )
    
    return TranscriptionResponse(
        project_id=project.id,
        job_id=job.id,
        status='queued',
        message='Transcription job created. Processing will begin shortly.'
    )


@router.post('/text-story', response_model=TextStoryResponse)
async def create_text_story(
    request: TextStoryRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    credit_service: CreditService = Depends(get_credit_service),
    db = Depends(get_db)
):
    """Create text story video from script"""
    # Check credits
    success, message = await credit_service.use_video_credit(current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=message
        )
    
    # Estimate voiceover minutes
    estimated_minutes = len(request.script) / 900  # ~900 chars per minute
    vo_success, vo_message = await credit_service.use_voiceover_minutes(
        current_user.id,
        estimated_minutes
    )
    if not vo_success:
        # Refund video credit
        await credit_service.add_credits(current_user.id, 'videos', 1)
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=vo_message
        )
    
    # Create project
    project = Project(
        user_id=current_user.id,
        name=f'Text Story - {request.script[:30]}...',
        type=ProjectType.TEXT_STORY,
        input_data=request.dict()
    )
    await db.projects.insert_one(project.dict())
    
    # Create job
    job = await job_service.create_job(
        project_id=project.id,
        user_id=current_user.id,
        job_type=JobType.TEXT_STORY,
        input_data=request.dict()
    )
    
    return TextStoryResponse(
        project_id=project.id,
        job_id=job.id,
        status='queued',
        message='Text story video creation started.'
    )


@router.post('/faceless', response_model=FacelessVideoResponse)
async def create_faceless_video(
    request: FacelessVideoRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    credit_service: CreditService = Depends(get_credit_service),
    db = Depends(get_db)
):
    """Create faceless video with AI"""
    # Check credits
    success, message = await credit_service.use_video_credit(current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=message
        )
    
    # Create project
    project = Project(
        user_id=current_user.id,
        name=f'Faceless Video - {request.style}',
        type=ProjectType.FACELESS,
        input_data=request.dict()
    )
    await db.projects.insert_one(project.dict())
    
    # Create job
    job = await job_service.create_job(
        project_id=project.id,
        user_id=current_user.id,
        job_type=JobType.FACELESS,
        input_data=request.dict()
    )
    
    return FacelessVideoResponse(
        project_id=project.id,
        job_id=job.id,
        status='queued',
        message=f'Faceless video creation started with {request.style} style.'
    )


@router.post('/voiceover', response_model=VoiceoverResponse)
async def create_voiceover(
    request: VoiceoverRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    credit_service: CreditService = Depends(get_credit_service),
    db = Depends(get_db)
):
    """Generate AI voiceover from text"""
    # Estimate voiceover minutes
    estimated_minutes = len(request.text) / 900  # ~900 chars per minute
    
    # Check credits
    success, message = await credit_service.use_voiceover_minutes(
        current_user.id,
        estimated_minutes
    )
    if not success:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=message
        )
    
    # Create project
    project = Project(
        user_id=current_user.id,
        name=f'Voiceover - {request.voice_id}',
        type=ProjectType.VOICEOVER,
        input_data=request.dict()
    )
    await db.projects.insert_one(project.dict())
    
    # Create job
    job = await job_service.create_job(
        project_id=project.id,
        user_id=current_user.id,
        job_type=JobType.VOICEOVER,
        input_data=request.dict()
    )
    
    return VoiceoverResponse(
        project_id=project.id,
        job_id=job.id,
        status='queued',
        message='Voiceover generation started.',
        estimated_duration=estimated_minutes * 60  # Convert to seconds
    )


@router.post('/transcription', response_model=TranscriptionResponse)
async def create_transcription(
    request: TranscriptionRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    credit_service: CreditService = Depends(get_credit_service),
    db = Depends(get_db)
):
    """Transcribe video to text"""
    # Check credits (uses video credit)
    success, message = await credit_service.use_video_credit(current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=message
        )
    
    # Create project
    project = Project(
        user_id=current_user.id,
        name='Video Transcription',
        type=ProjectType.TRANSCRIPTION,
        input_data=request.dict()
    )
    await db.projects.insert_one(project.dict())
    
    # Create job
    job = await job_service.create_job(
        project_id=project.id,
        user_id=current_user.id,
        job_type=JobType.TRANSCRIPTION,
        input_data=request.dict()
    )
    
    return TranscriptionResponse(
        project_id=project.id,
        job_id=job.id,
        status='queued',
        message='Transcription job started.'
    )


@router.post('/ai-images', response_model=AIImageResponse)
async def create_ai_images(
    request: AIImageRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    credit_service: CreditService = Depends(get_credit_service),
    db = Depends(get_db)
):
    """Generate AI images from prompt"""
    # Check credits
    success, message = await credit_service.use_ai_image_credit(
        current_user.id,
        request.num_images
    )
    if not success:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=message
        )
    
    # Create project
    project = Project(
        user_id=current_user.id,
        name=f'AI Images - {request.prompt[:30]}...',
        type=ProjectType.AI_IMAGES,
        input_data=request.dict()
    )
    await db.projects.insert_one(project.dict())
    
    # Create job
    job = await job_service.create_job(
        project_id=project.id,
        user_id=current_user.id,
        job_type=JobType.AI_IMAGE,
        input_data=request.dict()
    )
    
    return AIImageResponse(
        project_id=project.id,
        job_id=job.id,
        status='queued',
        message=f'Generating {request.num_images} AI images.'
    )


@router.post('/export', response_model=ExportResponse)
async def export_project(
    request: ExportRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service),
    credit_service: CreditService = Depends(get_credit_service),
    db = Depends(get_db)
):
    """Export project to final video"""
    # Verify project exists and belongs to user
    project = await db.projects.find_one({
        'id': request.project_id,
        'user_id': current_user.id
    })
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Project not found'
        )
    
    # Estimate export minutes based on project duration
    duration_minutes = (project.get('duration', 60) or 60) / 60
    
    # Check export credits
    success, message = await credit_service.use_export_minutes(
        current_user.id,
        duration_minutes
    )
    if not success:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=message
        )
    
    # Create export job
    job = await job_service.create_job(
        project_id=request.project_id,
        user_id=current_user.id,
        job_type=JobType.EXPORT,
        input_data=request.dict()
    )
    
    return ExportResponse(
        project_id=request.project_id,
        job_id=job.id,
        status='queued',
        message=f'Export started in {request.quality} quality.',
        credits_used=int(duration_minutes)
    )
