"""Authentication Router for ClipTagAI"""
from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any

from schemas.auth import (
    RegisterRequest, LoginRequest, TokenResponse, AuthResponse,
    ChangePasswordRequest
)
from services.auth_service import AuthService
from models.user import UserInDB
from utils.dependencies import get_auth_service
from utils.security import get_current_active_user

router = APIRouter(prefix='/auth', tags=['Authentication'])

@router.post('/register', response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(
    request: RegisterRequest,
    auth_service: AuthService = Depends(get_auth_service)
):
    """Register a new user"""
    # Check if user already exists
    existing_user = await auth_service.get_user_by_email(request.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail='Email already registered'
        )
    
    # Create user
    user = await auth_service.create_user(
        email=request.email,
        password=request.password,
        name=request.name
    )
    
    # Generate token
    access_token, expires_in = auth_service.create_access_token(user.id, user.email)
    
    return AuthResponse(
        user=user.to_user().dict(),
        token=TokenResponse(
            access_token=access_token,
            expires_in=expires_in
        )
    )

@router.post('/login', response_model=AuthResponse)
async def login(
    request: LoginRequest,
    auth_service: AuthService = Depends(get_auth_service)
):
    """Login with email and password"""
    user = await auth_service.authenticate(request.email, request.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid email or password'
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Account is disabled'
        )
    
    # Generate token
    access_token, expires_in = auth_service.create_access_token(user.id, user.email)
    
    return AuthResponse(
        user=user.to_user().dict(),
        token=TokenResponse(
            access_token=access_token,
            expires_in=expires_in
        )
    )

@router.get('/me')
async def get_current_user_info(
    current_user: UserInDB = Depends(get_current_active_user)
) -> Dict[str, Any]:
    """Get current authenticated user info"""
    return current_user.to_user().dict()

@router.post('/change-password')
async def change_password(
    request: ChangePasswordRequest,
    current_user: UserInDB = Depends(get_current_active_user),
    auth_service: AuthService = Depends(get_auth_service)
):
    """Change user password"""
    # Verify current password
    if not auth_service.verify_password(request.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail='Current password is incorrect'
        )
    
    # Update password
    new_hash = auth_service.hash_password(request.new_password)
    await auth_service.update_user(current_user.id, {'password_hash': new_hash})
    
    return {'message': 'Password changed successfully'}

@router.get('/credits')
async def get_user_credits(
    current_user: UserInDB = Depends(get_current_active_user)
) -> Dict[str, Any]:
    """Get user's current credits"""
    return {
        'plan': current_user.plan,
        'credits': current_user.credits.dict()
    }

@router.post('/refresh')
async def refresh_token(
    current_user: UserInDB = Depends(get_current_active_user),
    auth_service: AuthService = Depends(get_auth_service)
) -> TokenResponse:
    """Refresh access token"""
    access_token, expires_in = auth_service.create_access_token(
        current_user.id,
        current_user.email
    )
    
    return TokenResponse(
        access_token=access_token,
        expires_in=expires_in
    )
