"""Projects Router for ClipTagAI"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from datetime import datetime
import math

from schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse, ProjectListResponse
from models.project import Project, ProjectStatus, ProjectType
from models.user import UserInDB
from utils.dependencies import get_db
from utils.security import get_current_active_user

router = APIRouter(prefix='/projects', tags=['Projects'])

@router.post('', response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    request: ProjectCreate,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Create a new project"""
    project = Project(
        user_id=current_user.id,
        name=request.name,
        type=request.type,
        settings=request.settings or {},
        input_data=request.input_data or {}
    )
    
    await db.projects.insert_one(project.dict())
    
    return ProjectResponse(**project.dict())

@router.get('', response_model=ProjectListResponse)
async def list_projects(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: Optional[ProjectStatus] = None,
    type: Optional[ProjectType] = None,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """List user's projects with pagination"""
    query = {'user_id': current_user.id}
    
    if status:
        query['status'] = status.value
    if type:
        query['type'] = type.value
    
    # Get total count
    total = await db.projects.count_documents(query)
    
    # Get paginated results
    skip = (page - 1) * per_page
    cursor = db.projects.find(query).sort('created_at', -1).skip(skip).limit(per_page)
    
    projects = []
    async for doc in cursor:
        projects.append(ProjectResponse(**doc))
    
    return ProjectListResponse(
        projects=projects,
        total=total,
        page=page,
        per_page=per_page,
        total_pages=math.ceil(total / per_page) if total > 0 else 1
    )

@router.get('/{project_id}', response_model=ProjectResponse)
async def get_project(
    project_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Get a specific project"""
    project = await db.projects.find_one({
        'id': project_id,
        'user_id': current_user.id
    })
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Project not found'
        )
    
    return ProjectResponse(**project)

@router.patch('/{project_id}', response_model=ProjectResponse)
async def update_project(
    project_id: str,
    request: ProjectUpdate,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Update a project"""
    project = await db.projects.find_one({
        'id': project_id,
        'user_id': current_user.id
    })
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Project not found'
        )
    
    # Build update dict
    updates = {'updated_at': datetime.utcnow()}
    
    if request.name is not None:
        updates['name'] = request.name
    if request.settings is not None:
        updates['settings'] = request.settings
    if request.input_data is not None:
        updates['input_data'] = request.input_data
    
    await db.projects.update_one({'id': project_id}, {'$set': updates})
    
    updated_project = await db.projects.find_one({'id': project_id})
    return ProjectResponse(**updated_project)

@router.delete('/{project_id}')
async def delete_project(
    project_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Delete a project"""
    result = await db.projects.delete_one({
        'id': project_id,
        'user_id': current_user.id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Project not found'
        )
    
    # Also delete associated jobs and video assets
    await db.jobs.delete_many({'project_id': project_id})
    await db.video_assets.delete_many({'project_id': project_id})
    
    return {'message': 'Project deleted successfully'}

@router.get('/{project_id}/stats')
async def get_project_stats(
    project_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    db = Depends(get_db)
):
    """Get project statistics"""
    project = await db.projects.find_one({
        'id': project_id,
        'user_id': current_user.id
    })
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Project not found'
        )
    
    # Count jobs and assets
    jobs_count = await db.jobs.count_documents({'project_id': project_id})
    assets_count = await db.video_assets.count_documents({'project_id': project_id})
    
    return {
        'project_id': project_id,
        'jobs_count': jobs_count,
        'assets_count': assets_count,
        'status': project['status'],
        'created_at': project['created_at'],
        'updated_at': project['updated_at']
    }
