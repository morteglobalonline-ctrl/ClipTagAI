"""
Transcription Service for ClipTagAI
Uses faster-whisper for real speech-to-text transcription
"""
import os
import uuid
import asyncio
import logging
from pathlib import Path
from typing import Tuple, Dict, Any, List, Optional
from datetime import timedelta

logger = logging.getLogger('cliptagai.transcription')

# Transcription output directory
TRANSCRIPTION_DIR = Path('/app/backend/outputs/transcriptions')
TRANSCRIPTION_DIR.mkdir(parents=True, exist_ok=True)

# Max video duration for transcription (10 minutes = 600 seconds)
MAX_DURATION_SECONDS = 600

# Whisper model to use (tiny is fastest, base is better quality)
WHISPER_MODEL = "tiny"


def format_timestamp(seconds: float) -> str:
    """Format seconds to SRT timestamp format (HH:MM:SS,mmm)"""
    td = timedelta(seconds=seconds)
    hours, remainder = divmod(td.seconds, 3600)
    minutes, seconds = divmod(remainder, 60)
    milliseconds = int(td.microseconds / 1000)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{milliseconds:03d}"


def format_timestamp_display(seconds: float) -> str:
    """Format seconds to display format [MM:SS]"""
    minutes = int(seconds // 60)
    secs = int(seconds % 60)
    return f"[{minutes:02d}:{secs:02d}]"


class TranscriptionService:
    """Service for transcribing audio/video files"""
    
    def __init__(self):
        self.output_dir = TRANSCRIPTION_DIR
        self.model = None
        self.model_loaded = False
        self.max_duration = MAX_DURATION_SECONDS
    
    def _load_model(self):
        """Load whisper model (lazy loading)"""
        if not self.model_loaded:
            from faster_whisper import WhisperModel
            logger.info(f"Loading Whisper model: {WHISPER_MODEL}")
            # Use CPU with int8 quantization for efficiency
            self.model = WhisperModel(
                WHISPER_MODEL,
                device="cpu",
                compute_type="int8"
            )
            self.model_loaded = True
            logger.info("Whisper model loaded successfully")
    
    async def extract_audio(self, video_path: str, audio_path: str) -> Tuple[bool, str]:
        """
        Extract audio from video using ffmpeg
        Returns: (success, error_message)
        """
        try:
            logger.info(f"Extracting audio from: {video_path}")
            
            cmd = [
                'ffmpeg',
                '-y',
                '-i', video_path,
                '-vn',  # No video
                '-acodec', 'pcm_s16le',  # 16-bit PCM
                '-ar', '16000',  # 16kHz sample rate (optimal for Whisper)
                '-ac', '1',  # Mono
                audio_path
            ]
            
            process = await asyncio.create_subprocess_exec(
                *cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            
            stdout, stderr = await asyncio.wait_for(
                process.communicate(),
                timeout=120  # 2 minute timeout
            )
            
            if process.returncode != 0:
                error = stderr.decode()
                logger.error(f"Audio extraction failed: {error}")
                return False, f"Audio extraction failed: {error[:200]}"
            
            if not os.path.exists(audio_path) or os.path.getsize(audio_path) < 100:
                return False, "Audio extraction produced empty file"
            
            logger.info(f"Audio extracted to: {audio_path}")
            return True, ""
            
        except asyncio.TimeoutError:
            return False, "Audio extraction timed out"
        except Exception as e:
            logger.error(f"Audio extraction error: {e}")
            return False, str(e)
    
    async def get_duration(self, file_path: str) -> float:
        """Get media duration using ffprobe"""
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
            logger.error(f"Failed to get duration: {e}")
            return 0
    
    async def transcribe(
        self,
        media_path: str,
        language: str = None,
        progress_callback: Optional[callable] = None
    ) -> Tuple[bool, Dict[str, Any], str]:
        """
        Transcribe audio/video file
        
        Args:
            media_path: Path to media file
            language: Language code (auto-detect if None)
            progress_callback: Optional async callback for progress
        
        Returns: (success, result_dict, error_message)
        """
        unique_id = str(uuid.uuid4())[:8]
        audio_path = f"/tmp/audio_{unique_id}.wav"
        
        try:
            # Check duration
            if progress_callback:
                await progress_callback(5, "Checking video duration...")
            
            duration = await self.get_duration(media_path)
            if duration > self.max_duration:
                return False, {}, f"Video too long ({int(duration)}s). Maximum allowed is {self.max_duration}s (10 minutes)"
            
            if duration == 0:
                return False, {}, "Could not determine video duration"
            
            logger.info(f"Media duration: {duration}s")
            
            # Extract audio
            if progress_callback:
                await progress_callback(10, "Extracting audio...")
            
            success, error = await self.extract_audio(media_path, audio_path)
            if not success:
                return False, {}, error
            
            # Load model
            if progress_callback:
                await progress_callback(20, "Loading transcription model...")
            
            # Run model in executor to not block
            loop = asyncio.get_event_loop()
            
            def run_transcription():
                self._load_model()
                
                # Transcribe
                segments, info = self.model.transcribe(
                    audio_path,
                    language=language,
                    beam_size=1,  # Faster
                    best_of=1,
                    vad_filter=True,  # Filter out silence
                )
                
                return list(segments), info
            
            if progress_callback:
                await progress_callback(30, "Transcribing audio...")
            
            segments, info = await loop.run_in_executor(None, run_transcription)
            
            if progress_callback:
                await progress_callback(80, "Processing transcript...")
            
            # Process segments
            transcript_segments = []
            plain_text_parts = []
            srt_content = []
            
            for i, segment in enumerate(segments):
                transcript_segments.append({
                    'index': i + 1,
                    'start': round(segment.start, 2),
                    'end': round(segment.end, 2),
                    'text': segment.text.strip()
                })
                
                # Plain text with timestamps
                timestamp = format_timestamp_display(segment.start)
                plain_text_parts.append(f"{timestamp} {segment.text.strip()}")
                
                # SRT format
                srt_content.append(f"{i + 1}")
                srt_content.append(f"{format_timestamp(segment.start)} --> {format_timestamp(segment.end)}")
                srt_content.append(segment.text.strip())
                srt_content.append("")  # Empty line between entries
            
            # Generate output files
            srt_filename = f"transcript_{unique_id}.srt"
            txt_filename = f"transcript_{unique_id}.txt"
            
            srt_path = self.output_dir / srt_filename
            txt_path = self.output_dir / txt_filename
            
            # Write SRT file
            with open(srt_path, 'w', encoding='utf-8') as f:
                f.write('\n'.join(srt_content))
            
            # Write plain text file
            with open(txt_path, 'w', encoding='utf-8') as f:
                f.write('\n'.join(plain_text_parts))
            
            if progress_callback:
                await progress_callback(95, "Finalizing...")
            
            # Calculate word count
            full_text = ' '.join([s['text'] for s in transcript_segments])
            word_count = len(full_text.split())
            
            result = {
                'segments': transcript_segments,
                'plain_text': '\n'.join(plain_text_parts),
                'srt_url': f'/outputs/transcriptions/{srt_filename}',
                'txt_url': f'/outputs/transcriptions/{txt_filename}',
                'language': info.language if hasattr(info, 'language') else 'en',
                'language_probability': round(info.language_probability, 2) if hasattr(info, 'language_probability') else 1.0,
                'duration': round(duration, 2),
                'word_count': word_count,
                'segment_count': len(transcript_segments)
            }
            
            logger.info(f"Transcription complete: {word_count} words, {len(transcript_segments)} segments")
            
            return True, result, ""
            
        except Exception as e:
            logger.error(f"Transcription failed: {e}")
            return False, {}, str(e)
            
        finally:
            # Cleanup temp audio file
            if os.path.exists(audio_path):
                try:
                    os.remove(audio_path)
                except OSError:
                    pass


# Global instance
transcription_service = TranscriptionService()
