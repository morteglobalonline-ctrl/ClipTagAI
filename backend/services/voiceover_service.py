"""
Voiceover Service for ClipTagAI
Uses edge-tts for real text-to-speech synthesis
"""
import os
import uuid
import asyncio
import logging
from pathlib import Path
from typing import Tuple, Dict, Any, Optional

logger = logging.getLogger('cliptagai.voiceover')

# Output directory for generated audio
VOICEOVER_DIR = Path('/app/backend/outputs/voiceover')
VOICEOVER_DIR.mkdir(parents=True, exist_ok=True)

# Max text length (2000 characters)
MAX_TEXT_LENGTH = 2000

# Voice mappings
VOICES = {
    'en': {
        'default': 'en-US-JennyNeural',
        'male': 'en-US-GuyNeural',
        'female': 'en-US-JennyNeural',
        'name': 'English (US)'
    },
    'tr': {
        'default': 'tr-TR-EmelNeural',
        'male': 'tr-TR-AhmetNeural',
        'female': 'tr-TR-EmelNeural',
        'name': 'Turkish'
    },
    'es': {
        'default': 'es-ES-ElviraNeural',
        'male': 'es-ES-AlvaroNeural',
        'female': 'es-ES-ElviraNeural',
        'name': 'Spanish'
    },
    'fr': {
        'default': 'fr-FR-DeniseNeural',
        'male': 'fr-FR-HenriNeural',
        'female': 'fr-FR-DeniseNeural',
        'name': 'French'
    },
    'de': {
        'default': 'de-DE-KatjaNeural',
        'male': 'de-DE-ConradNeural',
        'female': 'de-DE-KatjaNeural',
        'name': 'German'
    }
}


class VoiceoverService:
    """Service for generating voiceovers using edge-tts"""
    
    def __init__(self):
        self.output_dir = VOICEOVER_DIR
        self.max_length = MAX_TEXT_LENGTH
        self.voices = VOICES
    
    def get_voice(self, language: str, gender: str = 'default') -> str:
        """Get voice ID for language and gender"""
        lang_voices = self.voices.get(language, self.voices['en'])
        return lang_voices.get(gender, lang_voices['default'])
    
    def get_supported_languages(self) -> Dict[str, str]:
        """Get dict of supported language codes and names"""
        return {code: info['name'] for code, info in self.voices.items()}
    
    async def get_audio_duration(self, file_path: str) -> float:
        """Get audio duration using ffprobe"""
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
            stdout, _ = await process.communicate()
            
            if process.returncode == 0:
                import json
                data = json.loads(stdout.decode())
                return float(data.get('format', {}).get('duration', 0))
            return 0
        except Exception as e:
            logger.error(f"Failed to get audio duration: {e}")
            return 0
    
    async def generate_voiceover(
        self,
        text: str,
        language: str = 'en',
        gender: str = 'default',
        progress_callback: Optional[callable] = None
    ) -> Tuple[bool, Dict[str, Any], str]:
        """
        Generate voiceover audio from text
        
        Args:
            text: Text to convert to speech
            language: Language code (en, tr, es, fr, de)
            gender: Voice gender (default, male, female)
            progress_callback: Optional async callback for progress updates
        
        Returns: (success, result_dict, error_message)
        """
        import edge_tts
        
        # Validate text length
        if len(text) > self.max_length:
            return False, {}, f"Text too long ({len(text)} chars). Maximum is {self.max_length} characters."
        
        if not text.strip():
            return False, {}, "Text cannot be empty"
        
        try:
            if progress_callback:
                await progress_callback(10, "Preparing text-to-speech...")
            
            # Get voice for language
            voice = self.get_voice(language, gender)
            lang_name = self.voices.get(language, {}).get('name', language.upper())
            
            logger.info(f"Generating voiceover: voice={voice}, text_length={len(text)}")
            
            # Generate unique filename
            unique_id = str(uuid.uuid4())[:8]
            output_filename = f"voiceover_{unique_id}.mp3"
            output_path = self.output_dir / output_filename
            
            if progress_callback:
                await progress_callback(30, f"Generating audio with {lang_name} voice...")
            
            # Create communicate instance and generate
            communicate = edge_tts.Communicate(text, voice)
            
            # Save to file
            await communicate.save(str(output_path))
            
            if progress_callback:
                await progress_callback(80, "Processing audio...")
            
            # Verify file exists
            if not output_path.exists() or output_path.stat().st_size < 100:
                return False, {}, "Audio generation failed - output file is empty"
            
            # Get file info
            file_size = output_path.stat().st_size
            duration = await self.get_audio_duration(str(output_path))
            
            if progress_callback:
                await progress_callback(95, "Finalizing...")
            
            result = {
                'audio_url': f'/outputs/voiceover/{output_filename}',
                'filename': output_filename,
                'voice_used': voice,
                'language': language,
                'language_name': lang_name,
                'duration_sec': round(duration, 2),
                'file_size': file_size,
                'text_length': len(text),
                'word_count': len(text.split())
            }
            
            logger.info(f"Voiceover generated: {output_filename}, duration={duration}s")
            
            return True, result, ""
            
        except Exception as e:
            logger.error(f"Voiceover generation failed: {e}")
            return False, {}, str(e)


# Global instance
voiceover_service = VoiceoverService()
