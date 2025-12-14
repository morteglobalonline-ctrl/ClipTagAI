"""ClipTagAI API Routers"""
from .auth import router as auth_router
from .projects import router as projects_router
from .videos import router as videos_router
from .tools import router as tools_router
from .jobs import router as jobs_router

__all__ = [
    'auth_router',
    'projects_router',
    'videos_router',
    'tools_router',
    'jobs_router'
]
