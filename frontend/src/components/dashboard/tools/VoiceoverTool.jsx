/**
 * AI Voiceover Tool - STABLE VERSION
 * Uses unified job polling from api.js
 */
import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, AlertCircle, Download, CheckCircle, 
  Loader2, Volume2, Play, Pause
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { Progress } from '../../ui/progress';
import api, { pollJob, getOutputUrl, toolsAPI } from '../../../services/api';

const LANGUAGES = [
  { code: 'en', name: 'English (US)', flag: '🇺🇸' },
  { code: 'tr', name: 'Turkish', flag: '🇹🇷' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
];

const MAX_CHARS = 2000;

const VoiceoverTool = () => {
  const [text, setText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  
  // Result state
  const [result, setResult] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const audioRef = useRef(null);
  const stopPollingRef = useRef(null);

  const charCount = text.length;
  const isOverLimit = charCount > MAX_CHARS;
  const canGenerate = text.trim().length > 0 && !isOverLimit && !isProcessing;

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (stopPollingRef.current) {
        stopPollingRef.current();
      }
    };
  }, []);

  const handleGenerate = async () => {
    if (!canGenerate) return;
    
    setError('');
    setResult(null);
    setIsProcessing(true);
    setProgress(0);
    setStatusMessage('Starting voiceover generation...');
    
    try {
      // Submit the job
      const response = await toolsAPI.voiceover({
        text: text.trim(),
        language: selectedLanguage,
        gender: 'default'
      });
      
      const { job_id } = response;
      
      if (!job_id) {
        throw new Error('No job_id returned from server');
      }
      
      setStatusMessage('Processing...');
      
      // Use unified job polling
      stopPollingRef.current = pollJob(job_id, (job) => {
        setProgress(job.progress);
        
        if (job.status === 'queued' || job.status === 'running') {
          if (job.progress < 30) {
            setStatusMessage('Preparing text-to-speech...');
          } else if (job.progress < 80) {
            setStatusMessage('Generating audio...');
          } else {
            setStatusMessage('Finalizing...');
          }
        } else if (job.status === 'completed') {
          setStatusMessage('Voiceover generated!');
          setIsProcessing(false);
          
          if (job.output_data) {
            setResult({
              audioUrl: getOutputUrl(job.output_data.audio_url || job.output_data.audio_download_url),
              voiceUsed: job.output_data.voice_used,
              language: job.output_data.language,
              languageName: job.output_data.language_name,
              durationSec: job.output_data.duration_sec,
              wordCount: job.output_data.word_count,
            });
          }
        } else if (job.status === 'failed') {
          setIsProcessing(false);
          setError(job.error || 'Voiceover generation failed');
          setStatusMessage('');
        }
      });
      
    } catch (err) {
      setIsProcessing(false);
      setStatusMessage('');
      
      const errorMsg = err.message || 'Failed to start voiceover generation';
      if (errorMsg.includes('too long') || errorMsg.includes('2000')) {
        setError('Text is too long. Maximum is 2000 characters.');
      } else {
        setError(errorMsg);
      }
    }
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleReset = () => {
    if (stopPollingRef.current) {
      stopPollingRef.current();
    }
    setText('');
    setResult(null);
    setError('');
    setProgress(0);
    setStatusMessage('');
    setIsPlaying(false);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-500/20 rounded-lg">
          <Mic className="w-6 h-6 text-purple-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">AI Voiceover</h2>
          <p className="text-gray-400 text-sm">Generate natural voice from text</p>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-medium">Error</p>
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-green-400">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">Voiceover Generated!</span>
          </div>
          
          {/* Audio Player */}
          <div className="bg-gray-800/50 rounded-lg p-4 space-y-4">
            <audio
              ref={audioRef}
              src={result.audioUrl}
              onEnded={() => setIsPlaying(false)}
              onError={() => setError('Failed to load audio')}
            />
            
            <div className="flex items-center gap-4">
              <Button
                onClick={handlePlayPause}
                size="icon"
                className="bg-purple-600 hover:bg-purple-700"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Volume2 className="w-4 h-4" />
                  <span>Duration: {formatDuration(result.durationSec)}</span>
                </div>
              </div>
            </div>
            
            {/* Info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Words:</span>
                <span className="text-gray-300 ml-2">{result.wordCount}</span>
              </div>
              <div>
                <span className="text-gray-500">Language:</span>
                <span className="text-gray-300 ml-2">{result.languageName || result.language}</span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-500">Voice:</span>
                <span className="text-gray-300 ml-2">{result.voiceUsed}</span>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex gap-3">
            <Button
              asChild
              className="bg-purple-600 hover:bg-purple-700"
            >
              <a href={result.audioUrl} download>
                <Download className="w-4 h-4 mr-2" />
                Download MP3
              </a>
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              className="border-gray-600"
            >
              Create Another
            </Button>
          </div>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="bg-gray-800/50 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
            <span className="text-white font-medium">Generating Voiceover</span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-gray-400 text-sm">{statusMessage}</p>
        </div>
      )}

      {/* Input Form - only show when not processing and no result */}
      {!isProcessing && !result && (
        <div className="space-y-6">
          {/* Language Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Language
            </label>
            <div className="grid grid-cols-5 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={`p-3 rounded-lg border text-center transition-colors ${
                    selectedLanguage === lang.code
                      ? 'border-purple-500 bg-purple-500/20 text-white'
                      : 'border-gray-700 hover:border-gray-600 text-gray-400 hover:text-gray-300'
                  }`}
                >
                  <div className="text-xl mb-1">{lang.flag}</div>
                  <div className="text-xs truncate">{lang.name.split(' ')[0]}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Text Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Text to Convert
            </label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter the text you want to convert to speech..."
              className="min-h-[200px] bg-gray-800/50 border-gray-700 text-white"
            />
            <div className="flex justify-between mt-2 text-sm">
              <span className={isOverLimit ? 'text-red-400' : 'text-gray-500'}>
                {charCount} / {MAX_CHARS} characters
              </span>
              {isOverLimit && (
                <span className="text-red-400">Text is too long</span>
              )}
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
          >
            <Mic className="w-4 h-4 mr-2" />
            Generate Voiceover
          </Button>
        </div>
      )}
    </div>
  );
};

export default VoiceoverTool;
