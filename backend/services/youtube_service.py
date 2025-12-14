"""
YouTube Video Download Service for ClipTagAI
Uses yt-dlp to download YouTube videos server-side
"""
import os
import re
import uuid
import asyncio
import logging
from pathlib import Path
from typing import Tuple, Dict, Any, Optional

logger = logging.getLogger('cliptagai.youtube')

# Media storage directory
MEDIA_DIR = Path('/app/backend/media')
MEDIA_DIR.mkdir(exist_ok=True)

# Max video duration (20 minutes = 1200 seconds)
MAX_DURATION_SECONDS = 1200


def is_youtube_url(url: str) -> bool:
    """Check if URL is a valid YouTube URL"""
    youtube_patterns = [
        r'^https?://(www\.)?youtube\.com/watch\?v=[a-zA-Z0-9_-]+',
        r'^https?://(www\.)?youtube\.com/shorts/[a-zA-Z0-9_-]+',
        r'^https?://youtu\.be/[a-zA-Z0-9_-]+',
        r'^https?://(www\.)?youtube\.com/embed/[a-zA-Z0-9_-]+',
    ]
    
    for pattern in youtube_patterns:
        if re.match(pattern, url):
            return True
    return False


class YouTubeService:
    """Service for downloading YouTube videos"""
    
    def __init__(self):
        self.media_dir = MEDIA_DIR
        self.max_duration = MAX_DURATION_SECONDS
    
    async def get_video_info(self, url: str) -> Tuple[bool, Dict[str, Any], str]:
        """
        Get video info without downloading
        Returns: (success, info_dict, error_message)
        """
        try:
            import yt_dlp
            
            ydl_opts = {
                'quiet': True,
                'no_warnings': True,
                'extract_flat': False,
                'no_check_certificates': True,
                'http_headers': {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                },
            }
            
            loop = asyncio.get_event_loop()
            
            def extract_info():
                with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                    return ydl.extract_info(url, download=False)
            
            info = await loop.run_in_executor(None, extract_info)
            
            if info:
                return True, info, ""
            return False, {}, "Failed to extract video info"
            
        except Exception as e:
            logger.error(f"Failed to get video info: {e}")
            return False, {}, str(e)
    
    async def download_video(
        self,
        url: str,
        progress_callback: Optional[callable] = None
    ) -> Tuple[bool, Dict[str, Any], str]:
        """
        Download YouTube video to local storage
        
        Args:
            url: YouTube URL
            progress_callback: Optional async callback for progress updates
        
        Returns: (success, result_dict, error_message)
        Result dict contains: media_url, filename, duration_sec, title, file_size
        """
        import yt_dlp
        
        if not is_youtube_url(url):
            return False, {}, "Invalid YouTube URL"
        
        try:
            # First, get video info to check duration
            logger.info(f"Fetching info for: {url}")
            success, info, error = await self.get_video_info(url)
            
            if not success:
                return False, {}, f"Failed to get video info: {error}"
            
            duration = info.get('duration', 0)
            title = info.get('title', 'Unknown')
            
            # Check duration limit
            if duration > self.max_duration:
                return False, {}, f"Video too long ({duration}s). Maximum allowed is {self.max_duration}s (20 minutes)"
            
            logger.info(f"Video: {title}, Duration: {duration}s")
            
            # Generate unique filename
            unique_id = str(uuid.uuid4())[:8]
            safe_title = re.sub(r'[^a-zA-Z0-9]', '_', title)[:30]
            output_filename = f"yt_{unique_id}_{safe_title}.mp4"
            output_path = self.media_dir / output_filename
            
            # yt-dlp options - use format that's more likely to work
            ydl_opts = {
                'format': 'best[ext=mp4]/best',  # Simpler format selection
                'outtmpl': str(output_path).replace('.mp4', ''),  # yt-dlp adds extension
                'quiet': True,
                'no_warnings': True,
                'no_check_certificates': True,
                'ignoreerrors': False,
                'extract_flat': False,
                # Add user agent to avoid blocks
                'http_headers': {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'en-us,en;q=0.5',
                },
            }
            
            logger.info(f"Downloading to: {output_path}")
            
            loop = asyncio.get_event_loop()
            
            def download():
                with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                    ydl.download([url])
            
            await loop.run_in_executor(None, download)
            
            # Verify file exists
            # yt-dlp might create file with different extension
            final_path = None
            possible_paths = [
                output_path,
                Path(str(output_path) + '.mp4'),
                Path(str(output_path).replace('.mp4', '') + '.mp4'),
                Path(str(output_path).replace('.mp4', '') + '.webm'),
                Path(str(output_path).replace('.mp4', '') + '.mkv'),
            ]
            
            # Also check for any file starting with our unique_id
            for f in self.media_dir.glob(f"yt_{unique_id}*"):
                possible_paths.append(f)
            
            for p in possible_paths:
                if p.exists() and p.stat().st_size > 1000:
                    final_path = p
                    break
            
            if not final_path:
                return False, {}, "Download completed but file not found"
            
            # If not mp4, we keep the original format
            output_path = final_path
            
            # Get file size
            file_size = output_path.stat().st_size
            
            # Get actual duration using ffprobe
            actual_duration = await self._get_duration_ffprobe(str(output_path))
            if actual_duration == 0:
                actual_duration = duration  # Fall back to yt-dlp info
            
            logger.info(f"Download complete: {output_path.name} ({file_size / (1024*1024):.2f} MB)")
            
            return True, {
                'media_url': f'/media/{output_path.name}',
                'filename': output_path.name,
                'duration_sec': actual_duration,
                'title': title,
                'file_size': file_size,
                'file_path': str(output_path)
            }, ""
            
        except Exception as e:
            logger.error(f"YouTube download failed: {e}")
            return False, {}, str(e)
    
    async def _get_duration_ffprobe(self, file_path: str) -> float:
        """Get video duration using ffprobe"""
        try:
            cmd = [
                'ffprobe',
                '-v', 'quiet',
                '-print_format', 'json',
                '-show_format',
                file_path
            ]
            
            process = await asyncio.create_subprocess_exec(
                *cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            stdout, stderr = await process.communicate()
            
            if process.returncode == 0:
                import json
                data = json.loads(stdout.decode())
                return float(data.get('format', {}).get('duration', 0))
            return 0
            
        except Exception as e:
            logger.error(f"ffprobe failed: {e}")
            return 0
    
    def cleanup_file(self, filename: str):
        """Remove a media file"""
        try:
            file_path = self.media_dir / filename
            if file_path.exists():
                os.remove(file_path)
                logger.info(f"Cleaned up: {filename}")
        except Exception as e:
            logger.warning(f"Failed to cleanup {filename}: {e}")


# Global instance
youtube_service = YouTubeService()
