"""
ClipTagAI Backend Server
Production-ready AI Video Creation Platform API
"""
from fastapi import FastAPI, APIRouter, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging
import os

from config import CORS_ORIGINS, UPLOAD_DIR
from utils.dependencies import get_db_client, close_db_client
from routers import auth_router, projects_router, videos_router, tools_router, jobs_router
from routers.ingest import router as ingest_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger('cliptagai')


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager"""
    # Startup
    logger.info("ClipTagAI Backend Starting...")
    
    # Initialize database connection
    get_db_client()  # Initialize connection
    logger.info("Database connection established")
    
    # Ensure upload directory exists
    UPLOAD_DIR.mkdir(exist_ok=True)
    logger.info(f"Upload directory ready: {UPLOAD_DIR}")
    
    yield
    
    # Shutdown
    logger.info("ClipTagAI Backend Shutting down...")
    await close_db_client()
    logger.info("Database connection closed")


# Create FastAPI app
app = FastAPI(
    title="ClipTagAI API",
    description="Production-ready AI Video Creation Platform API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Exception handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Internal server error",
            "message": str(exc) if os.environ.get('DEBUG') else "An unexpected error occurred"
        }
    )


# Create API router with /api prefix
api_router = APIRouter(prefix="/api")

# Health check endpoint
@api_router.get("/", tags=["Health"])
async def root():
    """API root - health check"""
    return {
        "service": "ClipTagAI API",
        "version": "1.0.0",
        "status": "healthy",
        "message": "Welcome to ClipTagAI - AI Video Creation Platform"
    }


@api_router.get("/health", tags=["Health"])
async def health_check():
    """Detailed health check"""
    from utils.dependencies import get_db
    db = get_db()
    
    try:
        # Test database connection
        await db.command("ping")
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    return {
        "status": "healthy",
        "database": db_status,
        "upload_dir": str(UPLOAD_DIR),
        "upload_dir_exists": UPLOAD_DIR.exists()
    }


# Include routers
api_router.include_router(auth_router)
api_router.include_router(projects_router)
api_router.include_router(videos_router)
api_router.include_router(tools_router)
api_router.include_router(jobs_router)
api_router.include_router(ingest_router)


# Mount API router
app.include_router(api_router)


# Mount static files for uploads
if UPLOAD_DIR.exists():
    app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# Mount static files for video outputs
from pathlib import Path
OUTPUT_DIR = Path('/app/backend/outputs')
OUTPUT_DIR.mkdir(exist_ok=True)
app.mount("/outputs", StaticFiles(directory=str(OUTPUT_DIR)), name="outputs")

# Mount static files for YouTube media downloads
MEDIA_DIR = Path('/app/backend/media')
MEDIA_DIR.mkdir(exist_ok=True)
app.mount("/media", StaticFiles(directory=str(MEDIA_DIR)), name="media")


# API v1 alias (for future versioning)
v1_router = APIRouter(prefix="/api/v1")
v1_router.include_router(auth_router)
v1_router.include_router(projects_router)
v1_router.include_router(videos_router)
v1_router.include_router(tools_router)
v1_router.include_router(jobs_router)
v1_router.include_router(ingest_router)
app.include_router(v1_router)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
