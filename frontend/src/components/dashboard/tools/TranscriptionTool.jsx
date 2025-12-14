/**
 * Transcription Tool - REAL IMPLEMENTATION (v1)
 * Uses faster-whisper for real speech-to-text transcription
 * Supports: Direct URLs, File Upload
 */
import React, { useState, useRef } from 'react';
import { 
  Captions, Upload, Link as LinkIcon, Clock, 
  AlertCircle, Download, CheckCircle, Loader2, X, 
  FileText, Copy, Youtube
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Progress } from '../../ui/progress';
import api from '../../../services/api';

const TranscriptionTool = () => {
  const [inputMethod, setInputMethod] = useState('url');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  
  // Result state
  const [result, setResult] = useState(null);
  const [copiedText, setCopiedText] = useState(false);
  
  const fileInputRef = useRef(null);
  const pollIntervalRef = useRef(null);

  const isYouTubeUrl = (url) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['video/', 'audio/'];
      if (!validTypes.some(type => file.type.startsWith(type))) {
        setError('Please select a video or audio file');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      setError('');
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const pollJobStatus = async (jobId) => {
    try {
      const response = await api.get(`/jobs/${jobId}/status`);
      const { status, progress: jobProgress, error_message } = response.data;
      
      setProgress(jobProgress || 0);
      
      if (status === 'running' || status === 'queued') {
        if (jobProgress < 20) {
          setStatusMessage('Downloading video...');
        } else if (jobProgress < 30) {
          setStatusMessage('Loading transcription model...');
        } else if (jobProgress < 80) {
          setStatusMessage('Transcribing audio...');
        } else {
          setStatusMessage('Generating transcript...');
        }
      } else if (status === 'completed') {
        clearInterval(pollIntervalRef.current);
        setStatusMessage('Transcription complete!');
        
        // Fetch full job details to get output_data
        try {
          const fullJobResponse = await api.get(`/jobs/${jobId}`);
          const output_data = fullJobResponse.data.output_data;
          
          if (output_data) {
            setResult(output_data);
          }
        } catch (detailsError) {
          console.error('Error fetching job details:', detailsError);
        }
        
        setIsProcessing(false);
      } else if (status === 'failed') {
        clearInterval(pollIntervalRef.current);
        setIsProcessing(false);
        setError(error_message || 'Transcription failed');
        setStatusMessage('');
      }
    } catch (err) {
      console.error('Polling error:', err);
    }
  };

  const handleTranscribe = async () => {
    setError('');
    setResult(null);
    
    let finalVideoUrl = videoUrl;
    
    // Handle URL input
    if (inputMethod === 'url') {
      if (!videoUrl.trim()) {
        setError('Please enter a video URL');
        return;
      }
      finalVideoUrl = videoUrl.trim();
      
      // Check if it's a YouTube URL
      if (isYouTubeUrl(finalVideoUrl)) {
        setIsProcessing(true);
        setStatusMessage('Downloading YouTube video...');
        setProgress(5);
        
        try {
          const ingestResponse = await api.post('/ingest/youtube', {
            url: finalVideoUrl
          });
          
          finalVideoUrl = ingestResponse.data.media_url;
          setStatusMessage('YouTube video downloaded');
          setProgress(15);
        } catch (err) {
          const errorMsg = err.response?.data?.detail || err.message;
          if (err.response?.status === 503 || errorMsg.includes('unavailable')) {
            setError('YouTube download is currently unavailable. Please use a direct video URL instead.');
          } else {
            setError('YouTube download failed: ' + errorMsg);
          }
          setIsProcessing(false);
          return;
        }
      }
    } 
    // Handle file upload
    else if (inputMethod === 'upload') {
      if (!selectedFile) {
        setError('Please select a file');
        return;
      }
      
      setIsProcessing(true);
      setStatusMessage('Uploading file...');
      setProgress(5);
      
      try {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        const uploadResponse = await api.post('/videos/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        finalVideoUrl = uploadResponse.data.url;
        setProgress(15);
      } catch (err) {
        setError('Failed to upload file: ' + (err.response?.data?.detail || err.message));
        setIsProcessing(false);
        return;
      }
    }
    
    // Start transcription
    setIsProcessing(true);
    setStatusMessage('Starting transcription...');
    setProgress(20);
    
    try {
      const response = await api.post('/tools/transcription', {
        video_url: finalVideoUrl,
        language: null  // Auto-detect
      });
      
      const { job_id } = response.data;
      setStatusMessage('Processing...');
      
      // Start polling
      pollIntervalRef.current = setInterval(() => pollJobStatus(job_id), 2000);
      
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message;
      if (errorMsg.includes('too long') || errorMsg.includes('10 minutes')) {
        setError('Video is too long. Maximum duration is 10 minutes.');
      } else {
        setError('Failed to start transcription: ' + errorMsg);
      }
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  const handleDownloadSRT = () => {
    if (result?.srt_url) {
      const baseUrl = process.env.REACT_APP_BACKEND_URL || '';
      window.open(`${baseUrl}${result.srt_url}`, '_blank');
    }
  };

  const handleDownloadTXT = () => {
    if (result?.txt_url) {
      const baseUrl = process.env.REACT_APP_BACKEND_URL || '';
      window.open(`${baseUrl}${result.txt_url}`, '_blank');
    }
  };

  const handleCopyText = () => {
    if (result?.plain_text) {
      navigator.clipboard.writeText(result.plain_text);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  const resetForm = () => {
    setResult(null);
    setProgress(0);
    setStatusMessage('');
    setError('');
    setVideoUrl('');
    clearFile();
  };

  const formatTimestamp = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-green-500 flex items-center justify-center">
            <Captions className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Video Transcription</h1>
            <p className="text-gray-400 text-sm">Transcribe any video with AI</p>
          </div>
        </div>
      </div>

      {/* Success State - Show transcript */}
      {result && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/30">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <h2 className="text-lg font-semibold text-white">Transcription Complete!</h2>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-gray-400 text-xs">Duration</p>
                <p className="text-white font-semibold">{formatTimestamp(result.duration)}</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-gray-400 text-xs">Words</p>
                <p className="text-white font-semibold">{result.word_count}</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-gray-400 text-xs">Segments</p>
                <p className="text-white font-semibold">{result.segment_count}</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-gray-400 text-xs">Language</p>
                <p className="text-white font-semibold uppercase">{result.language}</p>
              </div>
            </div>
            
            {/* Export Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={handleDownloadSRT}
                className="bg-teal-500 hover:bg-teal-600 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Export SRT
              </Button>
              <Button
                onClick={handleDownloadTXT}
                variant="outline"
                className="border-teal-500/50 text-teal-400 hover:bg-teal-500/10"
              >
                <FileText className="w-4 h-4 mr-2" />
                Export TXT
              </Button>
              <Button
                onClick={handleCopyText}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
              >
                <Copy className="w-4 h-4 mr-2" />
                {copiedText ? 'Copied!' : 'Copy Text'}
              </Button>
            </div>
          </div>
          
          {/* Transcript Display */}
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            <h3 className="text-lg font-semibold text-white mb-4">Transcript</h3>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
              {result.segments.map((segment) => (
                <div 
                  key={segment.index}
                  className="flex gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <span className="text-teal-400 font-mono text-sm whitespace-nowrap">
                    [{formatTimestamp(segment.start)}]
                  </span>
                  <p className="text-gray-300 text-sm flex-1">{segment.text}</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* New Transcription Button */}
          <div className="text-center">
            <Button
              onClick={resetForm}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
            >
              Transcribe Another Video
            </Button>
          </div>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="p-6 rounded-2xl bg-teal-500/10 border border-teal-500/30">
          <div className="flex items-center gap-3 mb-4">
            <Loader2 className="w-6 h-6 text-teal-400 animate-spin" />
            <h2 className="text-lg font-semibold text-white">Processing</h2>
          </div>
          <Progress value={progress} className="mb-3" />
          <p className="text-gray-400 text-sm">{statusMessage}</p>
          <p className="text-gray-500 text-xs mt-2">This may take a minute for longer videos...</p>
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
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            <h2 className="text-lg font-semibold text-white mb-4">Upload Video</h2>
            
            {/* Input Method Toggle */}
            <div className="flex gap-2 mb-6">
              <Button
                variant={inputMethod === 'url' ? 'default' : 'outline'}
                onClick={() => setInputMethod('url')}
                className={inputMethod === 'url' ? 'bg-white text-black' : 'border-white/10 text-gray-400 hover:bg-white/5'}
              >
                <LinkIcon className="w-4 h-4 mr-2" />
                Video URL
              </Button>
              <Button
                variant={inputMethod === 'upload' ? 'default' : 'outline'}
                onClick={() => setInputMethod('upload')}
                className={inputMethod === 'upload' ? 'bg-white text-black' : 'border-white/10 text-gray-400 hover:bg-white/5'}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload File
              </Button>
            </div>

            {inputMethod === 'url' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Paste video URL (MP4, MOV, or audio file)
                  </label>
                  <div className="relative">
                    <Input
                      type="url"
                      placeholder="https://example.com/video.mp4"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 pr-10"
                    />
                    {isYouTubeUrl(videoUrl) && (
                      <Youtube className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
                    )}
                  </div>
                  {isYouTubeUrl(videoUrl) && (
                    <p className="text-yellow-400 text-xs mt-2 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      YouTube support may be limited. Direct URLs recommended.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                  selectedFile ? 'border-teal-500 bg-teal-500/10' : 'border-white/10 hover:border-white/20'
                }`}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                {selectedFile ? (
                  <div className="space-y-3">
                    <CheckCircle className="w-12 h-12 text-teal-400 mx-auto" />
                    <p className="text-white font-medium">{selectedFile.name}</p>
                    <p className="text-gray-500 text-sm">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                    <Button
                      variant="ghost"
                      onClick={clearFile}
                      className="text-gray-400 hover:text-white"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                    <p className="text-white font-medium mb-2">Drop your file here</p>
                    <p className="text-gray-500 text-sm mb-4">MP4, MOV, MP3, WAV up to 500MB</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*,audio/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="file-upload"
                    />
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="border-white/10 text-white hover:bg-white/5"
                    >
                      Browse Files
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Transcribe Button */}
          <div className="flex flex-col items-center gap-4">
            <Button
              onClick={handleTranscribe}
              className="bg-gradient-to-r from-teal-500 to-green-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 hover:opacity-90"
            >
              <Captions className="w-5 h-5" />
              Transcribe Video
            </Button>
            <p className="text-gray-500 text-sm">
              AI-powered transcription with timestamps
            </p>
          </div>

          {/* Info Card */}
          <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-start gap-3">
            <Clock className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-medium">How it works</p>
              <p className="text-gray-400 text-sm">
                Upload a video or paste a URL. Our AI will extract the audio and generate
                an accurate transcript with timestamps. Export as SRT for subtitles or 
                plain text for editing.
              </p>
              <p className="text-yellow-400/80 text-xs mt-2">
                Note: Maximum video duration is 10 minutes for v1.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TranscriptionTool;
