"""Job Service for ClipTagAI Background Processing"""
import asyncio
import random
from datetime import datetime
from typing import Optional, List, Dict, Any
from motor.motor_asyncio import AsyncIOMotorDatabase

from models.job import Job, JobStatus, JobType, JobLog
from models.project import Project, ProjectStatus

class JobService:
    """Service for managing background jobs"""
    
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.jobs = db.jobs
        self.projects = db.projects
        self._running = False
        self._task = None
    
    async def create_job(
        self,
        project_id: str,
        user_id: str,
        job_type: JobType,
        input_data: Dict[str, Any] = None
    ) -> Job:
        """Create a new job"""
        job = Job(
            project_id=project_id,
            user_id=user_id,
            job_type=job_type,
            input_data=input_data or {},
            status=JobStatus.QUEUED
        )
        job.add_log(f'Job created: {job_type}')
        
        await self.jobs.insert_one(job.dict())
        
        # Start processing in background
        asyncio.create_task(self._process_job(job.id))
        
        return job
    
    async def get_job(self, job_id: str) -> Optional[Job]:
        """Get job by ID"""
        job_doc = await self.jobs.find_one({'id': job_id})
        if job_doc:
            return Job(**job_doc)
        return None
    
    async def get_jobs_by_project(self, project_id: str) -> List[Job]:
        """Get all jobs for a project"""
        cursor = self.jobs.find({'project_id': project_id}).sort('created_at', -1)
        jobs = []
        async for doc in cursor:
            jobs.append(Job(**doc))
        return jobs
    
    async def get_jobs_by_user(self, user_id: str, limit: int = 50) -> List[Job]:
        """Get recent jobs for a user"""
        cursor = self.jobs.find({'user_id': user_id}).sort('created_at', -1).limit(limit)
        jobs = []
        async for doc in cursor:
            jobs.append(Job(**doc))
        return jobs
    
    async def update_job_status(
        self,
        job_id: str,
        status: JobStatus,
        progress: int = None,
        output_data: Dict[str, Any] = None,
        error_message: str = None
    ) -> Optional[Job]:
        """Update job status"""
        updates = {
            'status': status.value,
            'updated_at': datetime.utcnow()
        }
        
        if progress is not None:
            updates['progress'] = progress
        
        if output_data is not None:
            updates['output_data'] = output_data
        
        if error_message is not None:
            updates['error_message'] = error_message
        
        if status == JobStatus.RUNNING:
            updates['started_at'] = datetime.utcnow()
        elif status in [JobStatus.COMPLETED, JobStatus.FAILED]:
            updates['completed_at'] = datetime.utcnow()
        
        await self.jobs.update_one({'id': job_id}, {'$set': updates})
        return await self.get_job(job_id)
    
    async def add_job_log(self, job_id: str, message: str, level: str = 'info'):
        """Add a log entry to job"""
        log = JobLog(message=message, level=level)
        await self.jobs.update_one(
            {'id': job_id},
            {
                '$push': {'logs': log.dict()},
                '$set': {'updated_at': datetime.utcnow()}
            }
        )
    
    async def _process_job(self, job_id: str):
        """Process a job (mocked implementation)"""
        job = await self.get_job(job_id)
        if not job:
            return
        
        # Update to running
        await self.update_job_status(job_id, JobStatus.RUNNING, progress=0)
        await self.add_job_log(job_id, 'Processing started')
        
        # Update project status
        await self.projects.update_one(
            {'id': job.project_id},
            {'$set': {'status': ProjectStatus.PROCESSING.value, 'updated_at': datetime.utcnow()}}
        )
        
        try:
            # Simulate processing with progress updates
            for i in range(1, 11):
                await asyncio.sleep(0.5)  # Simulate work
                progress = i * 10
                await self.update_job_status(job_id, JobStatus.RUNNING, progress=progress)
                await self.add_job_log(job_id, f'Processing: {progress}% complete')
            
            # Generate mocked output based on job type
            output_data = self._generate_mocked_output(job)
            
            # Mark as completed
            await self.update_job_status(
                job_id,
                JobStatus.COMPLETED,
                progress=100,
                output_data=output_data
            )
            await self.add_job_log(job_id, 'Processing completed successfully')
            
            # Update project
            await self.projects.update_one(
                {'id': job.project_id},
                {
                    '$set': {
                        'status': ProjectStatus.COMPLETED.value,
                        'output_data': output_data,
                        'completed_at': datetime.utcnow(),
                        'updated_at': datetime.utcnow()
                    }
                }
            )
            
        except Exception as e:
            await self.update_job_status(
                job_id,
                JobStatus.FAILED,
                error_message=str(e)
            )
            await self.add_job_log(job_id, f'Processing failed: {str(e)}', level='error')
            
            await self.projects.update_one(
                {'id': job.project_id},
                {'$set': {'status': ProjectStatus.FAILED.value, 'updated_at': datetime.utcnow()}}
            )
    
    def _generate_mocked_output(self, job: Job) -> Dict[str, Any]:
        """Generate mocked output based on job type"""
        base_url = 'https://cliptagai.com/outputs'
        
        if job.job_type == JobType.AUTO_CLIP:
            num_clips = job.input_data.get('num_clips', 5)
            return {
                'clips': [
                    {
                        'id': f'clip_{i+1}',
                        'url': f'{base_url}/clips/clip_{i+1}.mp4',
                        'thumbnail': f'{base_url}/thumbnails/clip_{i+1}.jpg',
                        'duration': random.randint(15, 60),
                        'score': random.randint(70, 99)
                    }
                    for i in range(num_clips)
                ],
                'total_clips': num_clips
            }
        
        elif job.job_type == JobType.SPLIT_SCREEN:
            return {
                'video_url': f'{base_url}/split/output.mp4',
                'thumbnail': f'{base_url}/split/thumbnail.jpg',
                'duration': 120,
                'layout': job.input_data.get('layout', 'top_bottom')
            }
        
        elif job.job_type == JobType.TEXT_STORY:
            return {
                'video_url': f'{base_url}/story/output.mp4',
                'thumbnail': f'{base_url}/story/thumbnail.jpg',
                'duration': random.randint(30, 180),
                'captions_url': f'{base_url}/story/captions.srt'
            }
        
        elif job.job_type == JobType.FACELESS:
            return {
                'video_url': f'{base_url}/faceless/output.mp4',
                'thumbnail': f'{base_url}/faceless/thumbnail.jpg',
                'duration': random.randint(60, 300),
                'style': job.input_data.get('style', 'cinematic')
            }
        
        elif job.job_type == JobType.VOICEOVER:
            text_length = len(job.input_data.get('text', ''))
            duration = text_length / 15  # Approximate 15 chars per second
            return {
                'audio_url': f'{base_url}/voiceover/output.mp3',
                'duration': round(duration, 2),
                'voice_id': job.input_data.get('voice_id', 'emma')
            }
        
        elif job.job_type == JobType.TRANSCRIPTION:
            return {
                'transcription': '''[00:00] Hello and welcome to today's video.
[00:05] In this video, we're going to explore AI video creation.
[00:12] First, let me show you how easy it is to create viral content.
[00:18] All you need to do is upload your script.
[00:26] The platform will automatically generate professional videos.
[00:32] You can customize everything from the background to the music.
[00:38] Let's dive in and see how it works...''',
                'srt_url': f'{base_url}/transcription/output.srt',
                'vtt_url': f'{base_url}/transcription/output.vtt',
                'word_count': 87,
                'duration': 45.0
            }
        
        elif job.job_type == JobType.AI_IMAGE:
            num_images = job.input_data.get('num_images', 4)
            return {
                'images': [
                    {
                        'id': f'img_{i+1}',
                        'url': f'{base_url}/images/generated_{i+1}.png',
                        'thumbnail': f'{base_url}/images/thumb_{i+1}.png'
                    }
                    for i in range(num_images)
                ]
            }
        
        elif job.job_type == JobType.EXPORT:
            return {
                'download_url': f'{base_url}/exports/final_video.mp4',
                'file_size': random.randint(10000000, 100000000),  # 10-100MB
                'format': job.input_data.get('format', 'mp4'),
                'quality': job.input_data.get('quality', '1080p'),
                'expires_at': datetime.utcnow().isoformat()
            }
        
        return {'message': 'Processing complete'}
