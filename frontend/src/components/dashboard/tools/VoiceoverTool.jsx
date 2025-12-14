/**
 * AI Voiceover Tool - REAL IMPLEMENTATION (v1)
 * Uses edge-tts for real text-to-speech synthesis
 * Supports: English, Turkish (and more)
 */
import React, { useState, useRef } from 'react';
import { 
  Mic, Clock, AlertCircle, Download, CheckCircle, 
  Loader2, Volume2, Play, Pause
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { Progress } from '../../ui/progress';
import api from '../../../services/api';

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
  const pollIntervalRef = useRef(null);

  const charCount = text.length;
  const isOverLimit = charCount > MAX_CHARS;
  const canGenerate = text.trim().length > 0 && !isOverLimit && !isProcessing;

  const pollJobStatus = async (jobId) => {
    try {
      const response = await api.get(`/jobs/${jobId}/status`);
      const { status, progress: jobProgress, error_message } = response.data;
      
      setProgress(jobProgress || 0);
      
      if (status === 'running' || status === 'queued') {
        if (jobProgress < 30) {
          setStatusMessage('Preparing text-to-speech...');
        } else if (jobProgress < 80) {
          setStatusMessage('Generating audio...');
        } else {
          setStatusMessage('Finalizing...');
        }
      } else if (status === 'completed') {
        clearInterval(pollIntervalRef.current);
        setStatusMessage('Voiceover generated!');
        
        // Fetch full job details to get output_data
        try {
          const fullJobResponse = await api.get(`/jobs/${jobId}`);
          const output_data = fullJobResponse.data.output_data;
          
          if (output_data) {
            const baseUrl = process.env.REACT_APP_BACKEND_URL || '';
            setResult({
              audioUrl: `${baseUrl}${output_data.audio_url || output_data.audio_download_url}`,
              voiceUsed: output_data.voice_used,
              language: output_data.language,
              languageName: output_data.language_name,
              durationSec: output_data.duration_sec,
              wordCount: output_data.word_count,
            });
          }
        } catch (detailsError) {
          console.error('Error fetching job details:', detailsError);
        }
        
        setIsProcessing(false);
      } else if (status === 'failed') {
        clearInterval(pollIntervalRef.current);
        setIsProcessing(false);
        setError(error_message || 'Voiceover generation failed');
        setStatusMessage('');
      }
    } catch (err) {
      console.error('Polling error:', err);
    }
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;
    
    setError('');
    setResult(null);
    setIsProcessing(true);
    setProgress(0);
    setStatusMessage('Starting voiceover generation...');
    
    try {
      const response = await api.post('/tools/voiceover', {
        text: text.trim(),
        language: selectedLanguage,
        gender: 'default'
      });
      
      const { job_id } = response.data;
      setStatusMessage('Processing...');
      
      // Start polling
      pollIntervalRef.current = setInterval(() => pollJobStatus(job_id), 1500);
      
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message;
      if (errorMsg.includes('too long') || errorMsg.includes('2000')) {
        setError('Text is too long. Maximum is 2000 characters.');
      } else {
        setError('Failed to start voiceover generation: ' + errorMsg);
      }
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  const handleDownload = () => {
    if (result?.audioUrl) {
      window.open(result.audioUrl, '_blank');
    }
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const resetForm = () => {
    setResult(null);
    setProgress(0);
    setStatusMessage('');
    setError('');
    setText('');
    setIsPlaying(false);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
            <Mic className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Voiceover</h1>
            <p className="text-gray-400 text-sm">Generate natural AI voiceovers</p>
          </div>
        </div>
      </div>

      {/* Success State - Show result */}
      {result && (
        <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/30">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <h2 className="text-lg font-semibold text-white">Voiceover Generated!</h2>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="p-3 rounded-lg bg-white/5">
              <p className="text-gray-400 text-xs">Duration</p>
              <p className="text-white font-semibold">{formatDuration(result.durationSec)}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/5">
              <p className="text-gray-400 text-xs">Words</p>
              <p className="text-white font-semibold">{result.wordCount}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/5">
              <p className="text-gray-400 text-xs">Language</p>
              <p className="text-white font-semibold">{result.languageName}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/5">
              <p className="text-gray-400 text-xs">Voice</p>
              <p className="text-white font-semibold text-xs truncate">{result.voiceUsed}</p>
            </div>
          </div>
          
          {/* Audio Player */}
          <div className="p-4 rounded-xl bg-white/5 mb-4">
            <div className="flex items-center gap-4">
              <button
                onClick={togglePlayback}
                className="w-12 h-12 rounded-full bg-violet-500 hover:bg-violet-600 flex items-center justify-center transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-white" />
                ) : (
                  <Play className="w-5 h-5 text-white ml-0.5" />
                )}
              </button>
              <div className="flex-1">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-violet-500 rounded-full w-0" />
                </div>
                <p className="text-gray-400 text-xs mt-1">
                  {formatDuration(result.durationSec)}
                </p>
              </div>
              <Volume2 className="w-5 h-5 text-gray-400" />
            </div>
            <audio
              ref={audioRef}
              src={result.audioUrl}
              onEnded={handleAudioEnded}
              className="hidden"
            />
          </div>
          
          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleDownload}
              className="bg-violet-500 hover:bg-violet-600 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              Download MP3
            </Button>
            <Button
              onClick={resetForm}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
            >
              Create Another
            </Button>
          </div>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="p-6 rounded-2xl bg-violet-500/10 border border-violet-500/30">
          <div className="flex items-center gap-3 mb-4">
            <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
            <h2 className="text-lg font-semibold text-white">Generating Voiceover</h2>
          </div>
          <Progress value={progress} className="mb-3" />
          <p className="text-gray-400 text-sm">{statusMessage}</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-medium">Error</p>
            <p className="text-gray-400 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Input Section - Hide when processing or showing results */}
      {!isProcessing && !result && (
        <>
          {/* Text Input */}
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            <h2 className="text-lg font-semibold text-white mb-4">Enter Your Text</h2>
            <Textarea
              placeholder="Type or paste the text you want to convert to speech..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none text-base"
            />
            <div className="flex justify-between mt-3">
              <span className={`text-xs ${isOverLimit ? 'text-red-400' : 'text-gray-500'}`}>
                {charCount} / {MAX_CHARS} characters
              </span>
              <span className="text-xs text-gray-500">
                ~{Math.ceil(charCount / 150)} seconds
              </span>
            </div>
            {isOverLimit && (
              <p className="text-red-400 text-sm mt-2 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                Text exceeds maximum length. Please shorten it.
              </p>
            )}
          </div>

          {/* Language Selection */}
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            <h2 className="text-lg font-semibold text-white mb-4">Choose Language</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={`p-4 rounded-xl border transition-all text-left ${
                    selectedLanguage === lang.code
                      ? 'border-violet-500 bg-violet-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{lang.flag}</span>
                    <div>
                      <p className="text-white font-medium text-sm">{lang.name}</p>
                      <p className="text-gray-500 text-xs uppercase">{lang.code}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex flex-col items-center gap-4">
            <Button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className={`px-12 py-6 text-lg rounded-xl font-semibold flex items-center gap-2 ${
                canGenerate
                  ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white hover:opacity-90'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Mic className="w-5 h-5" />
              Generate Voiceover
            </Button>
            <p className="text-gray-500 text-sm">
              AI-powered text-to-speech in seconds
            </p>
          </div>

          {/* Info Card */}
          <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-start gap-3">
            <Clock className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-medium">How it works</p>
              <p className="text-gray-400 text-sm">
                Enter your text and select a language. Our AI will generate natural-sounding 
                speech that you can preview and download as an MP3 file. 
                Perfect for videos, podcasts, and presentations.
              </p>
              <p className="text-yellow-400/80 text-xs mt-2">
                Note: Maximum 2000 characters per request.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VoiceoverTool;
