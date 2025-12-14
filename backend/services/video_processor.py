"""
Video Processing Service for ClipTagAI
Real video rendering using ffmpeg
"""
import os
import uuid
import asyncio
import aiohttp
import aiofiles
import subprocess
import logging
from pathlib import Path
from typing import Optional, Tuple, Dict, Any, List
from datetime import datetime

logger = logging.getLogger('cliptagai.video')

# Processing directories
PROCESSING_DIR = Path('/app/backend/processing')
OUTPUT_DIR = Path('/app/backend/outputs')
PROCESSING_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)


class VideoProcessingService:
    """Service for real video processing operations"""
    
    def __init__(self):
        self.processing_dir = PROCESSING_DIR
        self.output_dir = OUTPUT_DIR
        self.media_dir = Path('/app/backend/media')
        self.upload_dir = Path('/app/backend/uploads')
    
    async def download_video(self, url: str, filename: str) -> Tuple[bool, str, str]:
        """
        Download video from URL to local storage, or copy from local path
        Returns: (success, file_path, error_message)
        """
        file_path = self.processing_dir / filename
        
        try:
            # Check if it's a local media URL (from YouTube ingest)
            if url.startswith('/media/'):
                local_file = url.replace('/media/', '')
                source_path = self.media_dir / local_file
                if source_path.exists():
                    # Copy to processing directory
                    import shutil
                    shutil.copy(str(source_path), str(file_path))
                    logger.info(f"Copied local media to: {file_path}")
                    return True, str(file_path), ""
                else:
                    return False, "", f"Local media file not found: {local_file}"
            
            # Check if it's a local upload URL
            if url.startswith('/uploads/'):
                local_file = url.replace('/uploads/', '')
                source_path = self.upload_dir / local_file
                if source_path.exists():
                    # Copy to processing directory
                    import shutil
                    shutil.copy(str(source_path), str(file_path))
                    logger.info(f"Copied uploaded file to: {file_path}")
                    return True, str(file_path), ""
                else:
                    return False, "", f"Uploaded file not found: {local_file}"
            
            logger.info(f"Downloading video from: {url}")
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=300)) as response:
                    if response.status != 200:
                        return False, "", f"Failed to download video: HTTP {response.status}"
                    
                    # Get content length if available
                    content_length = response.headers.get('content-length')
                    if content_length:
                        logger.info(f"Video size: {int(content_length) / (1024*1024):.2f} MB")
                    
                    # Stream download to file
                    async with aiofiles.open(file_path, 'wb') as f:
                        async for chunk in response.content.iter_chunked(1024 * 1024):  # 1MB chunks
                            await f.write(chunk)
            
            logger.info(f"Video downloaded to: {file_path}")
            return True, str(file_path), ""
            
        except asyncio.TimeoutError:
            return False, "", "Download timed out"
        except Exception as e:
            logger.error(f"Download failed: {e}")
            return False, "", str(e)
    
    async def get_video_info(self, file_path: str) -> Dict[str, Any]:
        """Get video metadata using ffprobe"""
        try:
            cmd = [
                'ffprobe',
                '-v', 'quiet',
                '-print_format', 'json',
                '-show_format',
                '-show_streams',
                file_path
            ]
            
            process = await asyncio.create_subprocess_exec(
                *cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            stdout, stderr = await process.communicate()
            
            if process.returncode != 0:
                logger.error(f"ffprobe failed: {stderr.decode()}")
                return {}
            
            import json
            return json.loads(stdout.decode())
            
        except Exception as e:
            logger.error(f"Failed to get video info: {e}")
            return {}
    
    async def render_split_screen(
        self,
        video_a_path: str,
        video_b_path: str,
        output_filename: str,
        layout: str = 'top_bottom',
        progress_callback=None
    ) -> Tuple[bool, str, str]:
        """
        Render split screen video using ffmpeg
        
        Args:
            video_a_path: Path to top video
            video_b_path: Path to bottom video
            output_filename: Output filename
            layout: Only 'top_bottom' supported in v1
            progress_callback: Optional async callback for progress updates
        
        Returns: (success, output_path, error_message)
        """
        output_path = self.output_dir / output_filename
        
        try:
            logger.info(f"Starting split screen render: {layout}")
            logger.info(f"Video A (top): {video_a_path}")
            logger.info(f"Video B (bottom): {video_b_path}")
            
            if progress_callback:
                await progress_callback(10, "Preparing videos...")
            
            # Target dimensions for 9:16 vertical video (reduced for faster encoding)
            target_width = 720
            target_height = 1280
            half_height = target_height // 2  # 640 each
            
            # ffmpeg command for split screen - optimized for speed
            ffmpeg_cmd = [
                'ffmpeg',
                '-y',  # Overwrite output
                '-t', '30',  # Only process first 30 seconds of input
                '-i', video_a_path,  # Input 0: top video
                '-t', '30',  # Only process first 30 seconds of input
                '-i', video_b_path,  # Input 1: bottom video
                '-filter_complex',
                f'[0:v]scale={target_width}:{half_height}:force_original_aspect_ratio=decrease,'
                f'pad={target_width}:{half_height}:(ow-iw)/2:(oh-ih)/2:black,fps=24,setsar=1[top];'
                f'[1:v]scale={target_width}:{half_height}:force_original_aspect_ratio=decrease,'
                f'pad={target_width}:{half_height}:(ow-iw)/2:(oh-ih)/2:black,fps=24,setsar=1[bottom];'
                '[top][bottom]vstack=inputs=2[outv]',
                '-map', '[outv]',  # Map video output
                '-map', '0:a?',     # Map audio from first input (optional)
                '-c:v', 'libx264',  # H.264 video codec
                '-preset', 'ultrafast',  # Fastest encoding
                '-tune', 'fastdecode',  # Optimize for fast decoding
                '-crf', '32',       # Lower quality for speed
                '-c:a', 'aac',      # AAC audio codec
                '-b:a', '96k',      # Audio bitrate
                '-ac', '1',         # Mono audio
                '-ar', '22050',     # Lower sample rate
                '-shortest',        # End when shortest input ends
                '-t', '30',         # Max 30 seconds output
                str(output_path)
            ]
            
            if progress_callback:
                await progress_callback(20, "Rendering video...")
            
            logger.info("Running ffmpeg command...")
            
            # Run ffmpeg with timeout
            process = await asyncio.create_subprocess_exec(
                *ffmpeg_cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            
            try:
                stdout, stderr = await asyncio.wait_for(
                    process.communicate(),
                    timeout=120  # 2 minute timeout
                )
            except asyncio.TimeoutError:
                process.kill()
                await process.wait()
                return False, "", "Render timed out after 2 minutes"
            
            if process.returncode != 0:
                error_msg = stderr.decode()
                logger.error(f"ffmpeg failed: {error_msg}")
                return False, "", f"Render failed: {error_msg[:500]}"
            
            if progress_callback:
                await progress_callback(90, "Finalizing...")
            
            # Verify output file exists and has content
            if not output_path.exists() or output_path.stat().st_size < 1000:
                return False, "", "Output file is empty or missing"
            
            file_size_mb = output_path.stat().st_size / (1024 * 1024)
            logger.info(f"Render complete! Output: {output_path} ({file_size_mb:.2f} MB)")
            
            if progress_callback:
                await progress_callback(100, "Complete!")
            
            return True, str(output_path), ""
            
        except Exception as e:
            logger.error(f"Split screen render failed: {e}")
            return False, "", str(e)
    
    def cleanup_temp_files(self, *file_paths):
        """Remove temporary files"""
        for path in file_paths:
            try:
                if path and os.path.exists(path):
                    os.remove(path)
                    logger.info(f"Cleaned up: {path}")
            except Exception as e:
                logger.warning(f"Failed to cleanup {path}: {e}")
    
    def get_output_url(self, filename: str) -> str:
        """Get the public URL for an output file"""
        return f"/outputs/{filename}"
    
    async def get_video_duration(self, file_path: str) -> float:
        """Get video duration in seconds using ffprobe"""
        try:
            video_info = await self.get_video_info(file_path)
            if video_info and 'format' in video_info:
                return float(video_info['format'].get('duration', 0))
            return 0
        except Exception as e:
            logger.error(f"Failed to get video duration: {e}")
            return 0
    
    async def extract_clip(
        self,
        input_path: str,
        output_path: str,
        start_time: float,
        duration: float
    ) -> Tuple[bool, str]:
        """
        Extract a clip from a video using ffmpeg
        
        Args:
            input_path: Path to source video
            output_path: Path for output clip
            start_time: Start time in seconds
            duration: Duration of clip in seconds
        
        Returns: (success, error_message)
        """
        try:
            logger.info(f"Extracting clip: start={start_time}s, duration={duration}s")
            
            ffmpeg_cmd = [
                'ffmpeg',
                '-y',
                '-ss', str(start_time),  # Seek to start
                '-i', input_path,
                '-t', str(duration),  # Duration
                '-c:v', 'libx264',
                '-preset', 'fast',
                '-crf', '28',
                '-c:a', 'aac',
                '-b:a', '128k',
                '-movflags', '+faststart',  # Web optimization
                str(output_path)
            ]
            
            process = await asyncio.create_subprocess_exec(
                *ffmpeg_cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            
            try:
                stdout, stderr = await asyncio.wait_for(
                    process.communicate(),
                    timeout=60  # 1 minute timeout per clip
                )
            except asyncio.TimeoutError:
                process.kill()
                await process.wait()
                return False, "Clip extraction timed out"
            
            if process.returncode != 0:
                error_msg = stderr.decode()
                logger.error(f"Clip extraction failed: {error_msg}")
                return False, f"Extraction failed: {error_msg[:200]}"
            
            # Verify output exists
            if not os.path.exists(output_path) or os.path.getsize(output_path) < 1000:
                return False, "Output clip is empty or missing"
            
            logger.info(f"Clip extracted successfully: {output_path}")
            return True, ""
            
        except Exception as e:
            logger.error(f"Clip extraction error: {e}")
            return False, str(e)
    
    async def generate_auto_clips(
        self,
        video_path: str,
        num_clips: int,
        clip_duration_min: int,
        clip_duration_max: int,
        progress_callback=None
    ) -> Tuple[bool, List[Dict[str, Any]], str]:
        """
        Generate multiple clips from a video (evenly spaced)
        
        Args:
            video_path: Path to source video
            num_clips: Number of clips to generate
            clip_duration_min: Minimum clip duration in seconds
            clip_duration_max: Maximum clip duration in seconds
            progress_callback: Optional async callback for progress updates
        
        Returns: (success, clips_list, error_message)
        """
        import random
        
        try:
            # Get video duration
            total_duration = await self.get_video_duration(video_path)
            if total_duration < 10:
                return False, [], "Video is too short (minimum 10 seconds)"
            
            logger.info(f"Video duration: {total_duration}s, generating {num_clips} clips")
            
            # Calculate clip positions (evenly spaced)
            # Leave some buffer at start and end
            buffer = 2  # 2 second buffer
            usable_duration = total_duration - (2 * buffer)
            
            if usable_duration < clip_duration_min:
                return False, [], f"Video too short to extract {clip_duration_min}s clips"
            
            clips = []
            unique_id = str(uuid.uuid4())[:8]
            
            for i in range(num_clips):
                if progress_callback:
                    progress = 20 + int((i / num_clips) * 70)
                    await progress_callback(progress, f"Extracting clip {i+1} of {num_clips}...")
                
                # Calculate start position (evenly distributed)
                # Leave room for the clip duration
                max_start = total_duration - clip_duration_max - buffer
                if max_start < buffer:
                    max_start = buffer
                
                segment_size = (max_start - buffer) / max(num_clips, 1)
                start_time = buffer + (i * segment_size)
                
                # Add small random offset within segment (but not exceeding bounds)
                random_offset = random.uniform(0, min(segment_size * 0.5, 5))
                start_time = min(start_time + random_offset, max_start)
                
                # Determine clip duration
                max_possible_duration = total_duration - start_time - buffer
                clip_duration = random.uniform(
                    clip_duration_min,
                    min(clip_duration_max, max_possible_duration)
                )
                clip_duration = max(clip_duration, clip_duration_min)
                
                end_time = start_time + clip_duration
                
                # Generate output filename
                output_filename = f"clip_{unique_id}_{i+1}.mp4"
                output_path = self.output_dir / output_filename
                
                # Extract the clip
                success, error = await self.extract_clip(
                    video_path,
                    str(output_path),
                    start_time,
                    clip_duration
                )
                
                if success:
                    file_size = os.path.getsize(output_path) if os.path.exists(output_path) else 0
                    clips.append({
                        'index': i + 1,
                        'start_sec': round(start_time, 2),
                        'end_sec': round(end_time, 2),
                        'duration': round(clip_duration, 2),
                        'filename': output_filename,
                        'download_url': self.get_output_url(output_filename),
                        'file_size': file_size
                    })
                else:
                    logger.warning(f"Failed to extract clip {i+1}: {error}")
            
            if not clips:
                return False, [], "Failed to extract any clips"
            
            if progress_callback:
                await progress_callback(95, "Finalizing clips...")
            
            return True, clips, ""
            
        except Exception as e:
            logger.error(f"Auto clip generation failed: {e}")
            return False, [], str(e)


# Global instance
video_processor = VideoProcessingService()
