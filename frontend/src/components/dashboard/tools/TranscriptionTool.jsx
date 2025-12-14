/**
 * Transcription Tool - STABLE VERSION
 * Uses unified job polling from api.js
 */
import React, { useState, useRef, useEffect } from 'react';
import { 
  FileText, AlertCircle, Download, CheckCircle, 
  Loader2, Upload, Link as LinkIcon, X, Clock
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Progress } from '../../ui/progress';
import api, { pollJob, getOutputUrl, toolsAPI, videosAPI, ingestAPI, isYouTubeUrl } from '../../../services/api';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'tr', name: 'Turkish' },
  { code: 'auto', name: 'Auto Detect' },
];

const TranscriptionTool = () => {
  // Input state
  const [inputMethod, setInputMethod] = useState('url');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  
  // Result state
  const [result, setResult] = useState(null);
  
  const fileInputRef = useRef(null);
  const stopPollingRef = useRef(null);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (stopPollingRef.current) {
        stopPollingRef.current();
      }
    };
  }, []);

  const handleFileUpload = async (file) => {
    setIsUploading(true);
    setVideoFile(file);
    setError('');

    try {
      const response = await videosAPI.upload(file);
      setVideoUrl(response.url);
      setIsUploading(false);
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
      setIsUploading(false);
      setVideoFile(null);
    }
  };

  const canTranscribe = () => {
    const hasVideo = inputMethod === 'upload' 
      ? videoFile && videoUrl 
      : videoUrl.trim().length > 0;
    return hasVideo && !isProcessing && !isUploading;
  };

  const handleTranscribe = async () => {
    if (!canTranscribe()) return;
    
    setError('');
    setResult(null);
    setIsProcessing(true);
    setProgress(0);
    setStatusMessage('Preparing video...');
    
    try {
      let finalVideoUrl = videoUrl;
      
      // Handle YouTube URLs
      if (inputMethod === 'url' && isYouTubeUrl(videoUrl)) {
        setStatusMessage('Downloading YouTube video...');
        const ingestResponse = await ingestAPI.youtube(videoUrl);
        finalVideoUrl = ingestResponse.media_url;
      }
      
      setStatusMessage('Starting transcription...');
      
      // Submit the job
      const response = await toolsAPI.transcription({
        videoUrl: finalVideoUrl,
        language: selectedLanguage,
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
          if (job.progress < 20) {
            setStatusMessage('Downloading video...');
          } else if (job.progress < 40) {
            setStatusMessage('Loading transcription model...');
          } else if (job.progress < 90) {
            setStatusMessage('Transcribing audio...');
          } else {
            setStatusMessage('Generating transcript...');
          }
        } else if (job.status === 'completed') {
          setStatusMessage('Transcription complete!');
          setIsProcessing(false);
          
          if (job.output_data) {
            setResult({
              segments: job.output_data.segments || [],
              fullText: job.output_data.full_text || '',
              srtUrl: getOutputUrl(job.output_data.srt_url),
              textUrl: getOutputUrl(job.output_data.text_url),
              duration: job.output_data.duration,
              wordCount: job.output_data.word_count,
            });
          }
        } else if (job.status === 'failed') {
          setIsProcessing(false);
          setError(job.error || 'Transcription failed');
          setStatusMessage('');
        }
      });
      
    } catch (err) {
      setIsProcessing(false);
      setStatusMessage('');
      setError(err.message || 'Failed to transcribe video');
    }
  };

  const handleReset = () => {
    if (stopPollingRef.current) {
      stopPollingRef.current();
    }
    setVideoUrl('');
    setVideoFile(null);
    setResult(null);
    setError('');
    setProgress(0);
    setStatusMessage('');
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-500/20 rounded-lg">
          <FileText className="w-6 h-6 text-orange-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Transcription</h2>
          <p className="text-gray-400 text-sm">Convert speech to text with timestamps</p>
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
            <span className="font-medium">Transcription Complete!</span>
          </div>
          
          {/* Stats */}
          <div className="flex gap-4 text-sm text-gray-400">
            <span>Duration: {formatTime(result.duration)}</span>
            <span>Words: {result.wordCount || result.segments.length}</span>
            <span>Segments: {result.segments.length}</span>
          </div>
          
          {/* Transcript Preview */}
          {result.segments.length > 0 && (
            <div className="bg-gray-800/50 rounded-lg p-4 max-h-[300px] overflow-y-auto space-y-2">
              {result.segments.map((seg, idx) => (
                <div key={idx} className="flex gap-3 text-sm">
                  <span className="text-orange-400 font-mono shrink-0">
                    [{formatTime(seg.start)}]
                  </span>
                  <span className="text-gray-300">{seg.text}</span>
                </div>
              ))}
            </div>
          )}
          
          {result.segments.length === 0 && result.fullText && (
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-gray-300 text-sm">{result.fullText}</p>
            </div>
          )}
          
          {result.segments.length === 0 && !result.fullText && (
            <div className="bg-gray-800/50 rounded-lg p-4 text-center">
              <p className="text-gray-500">No speech detected in the video</p>
            </div>
          )}
          
          {/* Download Buttons */}
          <div className="flex gap-3">
            {result.srtUrl && (
              <Button asChild className="bg-orange-600 hover:bg-orange-700">
                <a href={result.srtUrl} download>
                  <Download className="w-4 h-4 mr-2" />
                  Download SRT
                </a>
              </Button>
            )}
            {result.textUrl && (
              <Button asChild variant="outline" className="border-gray-600">
                <a href={result.textUrl} download>
                  <Download className="w-4 h-4 mr-2" />
                  Download TXT
                </a>
              </Button>
            )}
            <Button onClick={handleReset} variant="outline" className="border-gray-600">
              Transcribe Another
            </Button>
          </div>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="bg-gray-800/50 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-orange-400 animate-spin" />
            <span className="text-white font-medium">Transcribing Video</span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-gray-400 text-sm">{statusMessage}</p>
        </div>
      )}

      {/* Input Form */}
      {!isProcessing && !result && (
        <div className="space-y-6">
          {/* Video Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-300">Video Source</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setInputMethod('url')}
                  className={`px-3 py-1 text-xs rounded ${
                    inputMethod === 'url' 
                      ? 'bg-orange-600 text-white' 
                      : 'bg-gray-700 text-gray-400 hover:text-white'
                  }`}
                >
                  <LinkIcon className="w-3 h-3 inline mr-1" />
                  URL
                </button>
                <button
                  onClick={() => setInputMethod('upload')}
                  className={`px-3 py-1 text-xs rounded ${
                    inputMethod === 'upload' 
                      ? 'bg-orange-600 text-white' 
                      : 'bg-gray-700 text-gray-400 hover:text-white'
                  }`}
                >
                  <Upload className="w-3 h-3 inline mr-1" />
                  Upload
                </button>
              </div>
            </div>

            {inputMethod === 'url' ? (
              <Input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Enter video URL (MP4, MOV, or YouTube)"
                className="bg-gray-800/50 border-gray-700"
              />
            ) : (
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    const f = e.target.files[0];
                    if (f) handleFileUpload(f);
                  }}
                  accept="video/*,audio/*"
                  className="hidden"
                />
                {videoFile ? (
                  <div className="flex items-center gap-2 bg-gray-800/50 rounded-lg p-3 border border-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-gray-300 truncate flex-1">{videoFile.name}</span>
                    <button
                      onClick={() => {
                        setVideoFile(null);
                        setVideoUrl('');
                      }}
                      className="text-gray-500 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full p-4 border-2 border-dashed border-gray-700 rounded-lg hover:border-orange-500 transition-colors text-gray-400 hover:text-white"
                  >
                    {isUploading ? (
                      <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                    ) : (
                      <>
                        <Upload className="w-5 h-5 mx-auto mb-2" />
                        <span className="text-sm">Click to upload video or audio</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Language Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Language
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={`p-2 rounded-lg border text-center text-sm transition-colors ${
                    selectedLanguage === lang.code
                      ? 'border-orange-500 bg-orange-500/20 text-white'
                      : 'border-gray-700 hover:border-gray-600 text-gray-400 hover:text-gray-300'
                  }`}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          </div>

          {/* Transcribe Button */}
          <Button
            onClick={handleTranscribe}
            disabled={!canTranscribe()}
            className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50"
          >
            <FileText className="w-4 h-4 mr-2" />
            Transcribe Video
          </Button>
        </div>
      )}
    </div>
  );
};

export default TranscriptionTool;
