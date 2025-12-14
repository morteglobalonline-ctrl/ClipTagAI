"""Job Service for ClipTagAI Background Processing"""
import asyncio
import random
import uuid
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
        """Process a job - routes to appropriate handler"""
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
            # Route to specific handler based on job type
            if job.job_type == JobType.SPLIT_SCREEN:
                output_data = await self._process_split_screen(job)
            elif job.job_type == JobType.AUTO_CLIP:
                output_data = await self._process_auto_clip(job)
            elif job.job_type == JobType.TRANSCRIPTION:
                output_data = await self._process_transcription(job)
            elif job.job_type == JobType.VOICEOVER:
                output_data = await self._process_voiceover(job)
            else:
                # Use mocked processing for other job types
                output_data = await self._process_mocked(job)
            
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
    
    async def _process_split_screen(self, job: Job) -> Dict[str, Any]:
        """
        REAL Split Screen Processing using ffmpeg
        Downloads videos, renders split screen, returns real file URL
        """
        from services.video_processor import video_processor
        
        job_id = job.id
        input_data = job.input_data
        
        # Get video URLs
        video_a_url = input_data.get('top_video_url') or input_data.get('videoA_url')
        video_b_url = input_data.get('bottom_video_url') or input_data.get('videoB_url')
        layout = input_data.get('layout', 'top_bottom')
        
        if not video_a_url or not video_b_url:
            raise ValueError("Both video URLs are required")
        
        # Progress callback
        async def update_progress(progress: int, message: str):
            await self.update_job_status(job_id, JobStatus.RUNNING, progress=progress)
            await self.add_job_log(job_id, message)
        
        await update_progress(5, f"Starting split screen render ({layout})")
        
        # Generate unique filenames
        unique_id = str(uuid.uuid4())[:8]
        video_a_file = f"input_a_{unique_id}.mp4"
        video_b_file = f"input_b_{unique_id}.mp4"
        output_file = f"split_{unique_id}.mp4"
        
        video_a_path = None
        video_b_path = None
        
        try:
            # Download Video A
            await update_progress(10, "Downloading top video...")
            success, video_a_path, error = await video_processor.download_video(video_a_url, video_a_file)
            if not success:
                raise ValueError(f"Failed to download top video: {error}")
            
            await update_progress(30, "Downloading bottom video...")
            success, video_b_path, error = await video_processor.download_video(video_b_url, video_b_file)
            if not success:
                raise ValueError(f"Failed to download bottom video: {error}")
            
            await update_progress(50, "Rendering split screen video...")
            
            # Render split screen
            success, output_path, error = await video_processor.render_split_screen(
                video_a_path,
                video_b_path,
                output_file,
                layout=layout,
                progress_callback=update_progress
            )
            
            if not success:
                raise ValueError(f"Render failed: {error}")
            
            await update_progress(95, "Finalizing output...")
            
            # Get output URL
            output_url = video_processor.get_output_url(output_file)
            
            # Get file info
            import os
            file_size = os.path.getsize(output_path) if os.path.exists(output_path) else 0
            
            # Get duration from ffprobe
            video_info = await video_processor.get_video_info(output_path)
            duration = 0
            if video_info and 'format' in video_info:
                duration = float(video_info['format'].get('duration', 0))
            
            return {
                'video_url': output_url,
                'download_url': output_url,
                'file_path': output_path,
                'file_size': file_size,
                'duration': round(duration, 2),
                'layout': layout,
                'format': 'mp4',
                'resolution': '1080x1920',
                'rendered': True
            }
            
        finally:
            # Cleanup input files (keep output)
            video_processor.cleanup_temp_files(video_a_path, video_b_path)
    
    async def _process_auto_clip(self, job: Job) -> Dict[str, Any]:
        """
        REAL Auto Clip Processing using ffmpeg
        Downloads video, extracts clips at evenly spaced intervals, returns real file URLs
        """
        from services.video_processor import video_processor
        
        job_id = job.id
        input_data = job.input_data
        
        # Get parameters
        video_url = input_data.get('video_url')
        num_clips = input_data.get('num_clips', 5)
        clip_duration_min = input_data.get('clip_duration_min', 10)
        clip_duration_max = input_data.get('clip_duration_max', 30)
        
        if not video_url:
            raise ValueError("Video URL is required")
        
        # Progress callback
        async def update_progress(progress: int, message: str):
            await self.update_job_status(job_id, JobStatus.RUNNING, progress=progress)
            await self.add_job_log(job_id, message)
        
        await update_progress(5, f"Starting auto clip generation ({num_clips} clips)")
        
        # Generate unique filename for source video
        unique_id = str(uuid.uuid4())[:8]
        source_file = f"source_{unique_id}.mp4"
        source_path = None
        
        try:
            # Download source video
            await update_progress(10, "Downloading source video...")
            success, source_path, error = await video_processor.download_video(video_url, source_file)
            if not success:
                raise ValueError(f"Failed to download video: {error}")
            
            await update_progress(20, "Analyzing video...")
            
            # Generate clips
            success, clips, error = await video_processor.generate_auto_clips(
                source_path,
                num_clips,
                clip_duration_min,
                clip_duration_max,
                progress_callback=update_progress
            )
            
            if not success:
                raise ValueError(f"Clip generation failed: {error}")
            
            await update_progress(98, "Finalizing output...")
            
            # Get source video info
            video_info = await video_processor.get_video_info(source_path)
            source_duration = 0
            if video_info and 'format' in video_info:
                source_duration = float(video_info['format'].get('duration', 0))
            
            return {
                'clips': clips,
                'total_clips': len(clips),
                'source_duration': round(source_duration, 2),
                'clip_duration_range': f"{clip_duration_min}-{clip_duration_max}s",
                'status': 'completed'
            }
            
        finally:
            # Cleanup source file (keep output clips)
            video_processor.cleanup_temp_files(source_path)
    
    async def _process_transcription(self, job: Job) -> Dict[str, Any]:
        """
        REAL Transcription Processing using faster-whisper
        Downloads video, extracts audio, transcribes, returns real SRT
        """
        from services.transcription_service import transcription_service
        from services.video_processor import video_processor
        
        job_id = job.id
        input_data = job.input_data
        
        # Get parameters
        video_url = input_data.get('video_url')
        language = input_data.get('language')  # None = auto-detect
        
        if not video_url:
            raise ValueError("Video URL is required")
        
        # Progress callback
        async def update_progress(progress: int, message: str):
            await self.update_job_status(job_id, JobStatus.RUNNING, progress=progress)
            await self.add_job_log(job_id, message)
        
        await update_progress(5, "Starting transcription...")
        
        # Generate unique filename for source video
        unique_id = str(uuid.uuid4())[:8]
        source_file = f"transcribe_source_{unique_id}.mp4"
        source_path = None
        
        try:
            # Download source video
            await update_progress(10, "Downloading video...")
            success, source_path, error = await video_processor.download_video(video_url, source_file)
            if not success:
                raise ValueError(f"Failed to download video: {error}")
            
            # Run transcription
            success, result, error = await transcription_service.transcribe(
                source_path,
                language=language,
                progress_callback=update_progress
            )
            
            if not success:
                raise ValueError(f"Transcription failed: {error}")
            
            await update_progress(98, "Finalizing...")
            
            return {
                'segments': result['segments'],
                'plain_text': result['plain_text'],
                'srt_url': result['srt_url'],
                'txt_url': result['txt_url'],
                'language': result['language'],
                'language_probability': result['language_probability'],
                'duration': result['duration'],
                'word_count': result['word_count'],
                'segment_count': result['segment_count'],
                'status': 'completed'
            }
            
        finally:
            # Cleanup source file
            if source_path:
                video_processor.cleanup_temp_files(source_path)
    
    async def _process_voiceover(self, job: Job) -> Dict[str, Any]:
        """
        REAL Voiceover Processing using edge-tts
        Converts text to speech and returns MP3 file
        """
        from services.voiceover_service import voiceover_service
        
        job_id = job.id
        input_data = job.input_data
        
        # Get parameters
        text = input_data.get('text', '')
        language = input_data.get('language', 'en')
        gender = input_data.get('gender', 'default')
        
        if not text:
            raise ValueError("Text is required")
        
        # Progress callback
        async def update_progress(progress: int, message: str):
            await self.update_job_status(job_id, JobStatus.RUNNING, progress=progress)
            await self.add_job_log(job_id, message)
        
        await update_progress(5, "Starting voiceover generation...")
        
        # Generate voiceover
        success, result, error = await voiceover_service.generate_voiceover(
            text=text,
            language=language,
            gender=gender,
            progress_callback=update_progress
        )
        
        if not success:
            raise ValueError(f"Voiceover generation failed: {error}")
        
        await update_progress(98, "Finalizing...")
        
        return {
            'audio_url': result['audio_url'],
            'audio_download_url': result['audio_url'],
            'filename': result['filename'],
            'voice_used': result['voice_used'],
            'language': result['language'],
            'language_name': result['language_name'],
            'duration_sec': result['duration_sec'],
            'file_size': result['file_size'],
            'text_length': result['text_length'],
            'word_count': result['word_count'],
            'status': 'completed'
        }
    
    async def _process_mocked(self, job: Job) -> Dict[str, Any]:
        """Mocked processing for other job types"""
        job_id = job.id
        
        # Simulate processing with progress updates
        for i in range(1, 11):
            await asyncio.sleep(0.5)  # Simulate work
            progress = i * 10
            await self.update_job_status(job_id, JobStatus.RUNNING, progress=progress)
            await self.add_job_log(job_id, f'Processing: {progress}% complete')
        
        return self._generate_mocked_output(job)
    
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
