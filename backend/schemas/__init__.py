"""ClipTagAI API Schemas"""
from .auth import (
    RegisterRequest, LoginRequest, TokenResponse, AuthResponse,
    PasswordResetRequest, PasswordResetConfirm, ChangePasswordRequest
)
from .project import ProjectCreate, ProjectUpdate, ProjectResponse, ProjectListResponse
from .video import VideoUploadResponse, VideoAssetResponse, VideoFromUrlRequest, VideoListResponse
from .tool import (
    AutoClipRequest, AutoClipResponse,
    SplitScreenRequest, SplitScreenResponse,
    TextStoryRequest, TextStoryResponse,
    FacelessVideoRequest, FacelessVideoResponse,
    VoiceoverRequest, VoiceoverResponse,
    TranscriptionRequest, TranscriptionResponse,
    AIImageRequest, AIImageResponse,
    ExportRequest, ExportResponse
)
from .job import JobLogResponse, JobResponse, JobDetailResponse, JobListResponse

__all__ = [
    'RegisterRequest', 'LoginRequest', 'TokenResponse', 'AuthResponse',
    'PasswordResetRequest', 'PasswordResetConfirm', 'ChangePasswordRequest',
    'ProjectCreate', 'ProjectUpdate', 'ProjectResponse', 'ProjectListResponse',
    'VideoUploadResponse', 'VideoAssetResponse', 'VideoFromUrlRequest', 'VideoListResponse',
    'AutoClipRequest', 'AutoClipResponse',
    'SplitScreenRequest', 'SplitScreenResponse',
    'TextStoryRequest', 'TextStoryResponse',
    'FacelessVideoRequest', 'FacelessVideoResponse',
    'VoiceoverRequest', 'VoiceoverResponse',
    'TranscriptionRequest', 'TranscriptionResponse',
    'AIImageRequest', 'AIImageResponse',
    'ExportRequest', 'ExportResponse',
    'JobLogResponse', 'JobResponse', 'JobDetailResponse', 'JobListResponse'
]
