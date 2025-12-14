"""Jobs Router for ClipTagAI"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional

from schemas.job import JobResponse, JobDetailResponse, JobListResponse
from models.user import UserInDB
from services.job_service import JobService
from utils.dependencies import get_job_service
from utils.security import get_current_active_user

router = APIRouter(prefix='/jobs', tags=['Jobs'])


@router.get('', response_model=JobListResponse)
async def list_jobs(
    project_id: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=100),
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service)
):
    """List user's jobs"""
    if project_id:
        jobs = await job_service.get_jobs_by_project(project_id)
        # Filter by user
        jobs = [j for j in jobs if j.user_id == current_user.id]
    else:
        jobs = await job_service.get_jobs_by_user(current_user.id, limit=limit)
    
    if status:
        jobs = [j for j in jobs if j.status == status]
    
    return JobListResponse(
        jobs=[JobResponse(**j.dict()) for j in jobs[:limit]],
        total=len(jobs)
    )


@router.get('/{job_id}', response_model=JobDetailResponse)
async def get_job(
    job_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service)
):
    """Get job details"""
    job = await job_service.get_job(job_id)
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Job not found'
        )
    
    if job.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Access denied'
        )
    
    return JobDetailResponse(**job.dict())


@router.get('/{job_id}/status')
async def get_job_status(
    job_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service)
):
    """Get job status (lightweight endpoint for polling)"""
    job = await job_service.get_job(job_id)
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Job not found'
        )
    
    if job.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Access denied'
        )
    
    return {
        'id': job.id,
        'status': job.status,
        'progress': job.progress,
        'error_message': job.error_message,
        'completed_at': job.completed_at
    }


@router.post('/{job_id}/cancel')
async def cancel_job(
    job_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    job_service: JobService = Depends(get_job_service)
):
    """Cancel a queued or running job"""
    job = await job_service.get_job(job_id)
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Job not found'
        )
    
    if job.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Access denied'
        )
    
    if job.status not in ['queued', 'running']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f'Cannot cancel job with status: {job.status}'
        )
    
    from models.job import JobStatus
    await job_service.update_job_status(
        job_id,
        JobStatus.CANCELLED,
        error_message='Cancelled by user'
    )
    await job_service.add_job_log(job_id, 'Job cancelled by user', level='warning')
    
    return {'message': 'Job cancelled successfully'}
