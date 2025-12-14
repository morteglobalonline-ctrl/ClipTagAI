/**
 * Auto Clip Tool - REAL IMPLEMENTATION (v1)
 * Extracts clips from videos using ffmpeg
 * Supports: Direct URLs, File Upload, YouTube URLs
 * AI captions/effects remain "Coming soon"
 */
import React, { useState, useRef } from 'react';
import { 
  Upload, Link as LinkIcon, Scissors, Sparkles, Clock, 
  AlertCircle, Download, CheckCircle, Loader2, X, Youtube
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Slider } from '../../ui/slider';
import { Progress } from '../../ui/progress';
import api from '../../../services/api';

const AutoClipTool = () => {
  const [inputMethod, setInputMethod] = useState('url');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [clipDuration, setClipDuration] = useState([30]);
  const [selectedClips, setSelectedClips] = useState(5);
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [jobId, setJobId] = useState(null);
  const [clips, setClips] = useState([]);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef(null);
  const pollIntervalRef = useRef(null);

  // Check if URL is YouTube
  const isYouTubeUrl = (url) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  // Map slider value to duration range
  const getDurationRange = () => {
    if (clipDuration[0] <= 30) {
      return { min: 10, max: 30, label: '10-30s (Short)' };
    } else {
      return { min: 30, max: 60, label: '30-60s (Medium)' };
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        setError('Please select a video file');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) {
      setSelectedFile(file);
      setError('');
    } else {
      setError('Please drop a video file');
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
        setStatusMessage(`Processing clips... ${jobProgress || 0}%`);
      } else if (status === 'completed') {
        clearInterval(pollIntervalRef.current);
        setStatusMessage('Clips generated successfully!');
        
        // Fetch full job details to get output_data
        try {
          const fullJobResponse = await api.get(`/jobs/${jobId}`);
          const output_data = fullJobResponse.data.output_data;
          
          if (output_data && output_data.clips) {
            setClips(output_data.clips);
          }
        } catch (detailsError) {
          console.error('Error fetching job details:', detailsError);
        }
        
        setIsProcessing(false);
      } else if (status === 'failed') {
        clearInterval(pollIntervalRef.current);
        setIsProcessing(false);
        setError(error_message || 'Processing failed');
        setStatusMessage('');
      }
    } catch (err) {
      console.error('Polling error:', err);
    }
  };

  const handleGenerate = async () => {
    setError('');
    setClips([]);
    
    let finalVideoUrl = videoUrl;
    
    // Handle URL input
    if (inputMethod === 'url') {
      if (!videoUrl.trim()) {
        setError('Please enter a video URL');
        return;
      }
      finalVideoUrl = videoUrl.trim();
      
      // Check if it's a YouTube URL - need to ingest first
      if (isYouTubeUrl(finalVideoUrl)) {
        setIsProcessing(true);
        setStatusMessage('Downloading YouTube video...');
        setProgress(5);
        
        try {
          const ingestResponse = await api.post('/ingest/youtube', {
            url: finalVideoUrl
          });
          
          finalVideoUrl = ingestResponse.data.media_url;
          setStatusMessage(`Downloaded: ${ingestResponse.data.title}`);
          setProgress(20);
        } catch (err) {
          const errorMsg = err.response?.data?.detail || err.message;
          // Check if it's a YouTube restriction issue
          if (err.response?.status === 503 || errorMsg.includes('unavailable') || errorMsg.includes('restricted')) {
            setError('YouTube download is currently unavailable due to platform restrictions. Please use a direct video URL (MP4, MOV) instead.');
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
        setError('Please select a video file');
        return;
      }
      
      setIsProcessing(true);
      setStatusMessage('Uploading video...');
      setProgress(5);
      
      try {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        const uploadResponse = await api.post('/videos/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        finalVideoUrl = uploadResponse.data.url;
        setProgress(20);
      } catch (err) {
        setError('Failed to upload video: ' + (err.response?.data?.detail || err.message));
        setIsProcessing(false);
        return;
      }
    }
    
    // Get duration range
    const durationRange = getDurationRange();
    
    // Start processing
    setIsProcessing(true);
    setStatusMessage('Creating auto-clip job...');
    setProgress(25);
    
    try {
      const response = await api.post('/tools/auto-clip', {
        video_url: finalVideoUrl,
        num_clips: selectedClips,
        clip_duration_min: durationRange.min,
        clip_duration_max: durationRange.max,
        ai_enhancement: false,
        add_captions: false
      });
      
      const { job_id } = response.data;
      setJobId(job_id);
      setStatusMessage('Processing video...');
      setProgress(30);
      
      // Start polling
      pollIntervalRef.current = setInterval(() => pollJobStatus(job_id), 2000);
      
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to start processing');
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  const handleDownload = (clip) => {
    const baseUrl = process.env.REACT_APP_BACKEND_URL || '';
    window.open(`${baseUrl}${clip.download_url}`, '_blank');
  };

  const resetForm = () => {
    setClips([]);
    setJobId(null);
    setProgress(0);
    setStatusMessage('');
    setError('');
    setVideoUrl('');
    clearFile();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Scissors className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Generate Clips</h1>
            <p className="text-gray-400 text-sm">Extract clips from your video automatically</p>
          </div>
        </div>
      </div>

      {/* Success State - Show generated clips */}
      {clips.length > 0 && (
        <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/30">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <h2 className="text-lg font-semibold text-white">
              {clips.length} Clips Generated Successfully!
            </h2>
          </div>
          
          <div className="space-y-3">
            {clips.map((clip) => (
              <div 
                key={clip.index}
                className="flex items-center justify-between p-4 rounded-xl bg-white/5"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <span className="text-purple-400 font-semibold">{clip.index}</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">Clip {clip.index}</p>
                    <p className="text-gray-500 text-sm">
                      {clip.start_sec}s - {clip.end_sec}s ({clip.duration}s)
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => handleDownload(clip)}
                  className="bg-purple-500 hover:bg-purple-600 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-white/10">
            <Button
              onClick={resetForm}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
            >
              Create More Clips
            </Button>
          </div>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="p-6 rounded-2xl bg-purple-500/10 border border-purple-500/30">
          <div className="flex items-center gap-3 mb-4">
            <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
            <h2 className="text-lg font-semibold text-white">Processing Video</h2>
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
      {!isProcessing && clips.length === 0 && (
        <>
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            <h2 className="text-lg font-semibold text-white mb-4">Upload Your Video</h2>
            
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
                    Paste video URL (MP4, MOV, or YouTube)
                  </label>
                  <div className="relative">
                    <Input
                      type="url"
                      placeholder="https://youtube.com/watch?v=... or direct video URL"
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
                      YouTube support may be limited. Direct video URLs (MP4) are recommended.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                  selectedFile ? 'border-purple-500 bg-purple-500/10' : 'border-white/10 hover:border-white/20'
                }`}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                {selectedFile ? (
                  <div className="space-y-3">
                    <CheckCircle className="w-12 h-12 text-purple-400 mx-auto" />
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
                    <p className="text-white font-medium mb-2">Drop your video here</p>
                    <p className="text-gray-500 text-sm mb-4">or click to browse (MP4, MOV, up to 500MB)</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="video-upload"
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

          {/* Settings */}
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            <h2 className="text-lg font-semibold text-white mb-4">Clip Settings</h2>
            
            <div className="space-y-6">
              {/* Clip Duration Range */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm text-gray-400">Target Clip Duration</label>
                  <span className="text-sm text-white font-medium">{getDurationRange().label}</span>
                </div>
                <Slider
                  value={clipDuration}
                  onValueChange={setClipDuration}
                  min={15}
                  max={60}
                  step={15}
                  className="w-full"
                />
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-gray-500">10-30s</span>
                  <span className="text-xs text-gray-500">30-60s</span>
                </div>
              </div>

              {/* Number of Clips */}
              <div>
                <label className="block text-sm text-gray-400 mb-2">Number of Clips</label>
                <div className="flex gap-2 flex-wrap">
                  {[3, 5, 10, 15].map((num) => (
                    <Button
                      key={num}
                      variant="outline"
                      className={`border-white/10 ${
                        selectedClips === num 
                          ? 'bg-purple-500/20 border-purple-500 text-white' 
                          : 'text-gray-400 hover:bg-white/5'
                      }`}
                      onClick={() => setSelectedClips(num)}
                    >
                      {num} clips
                    </Button>
                  ))}
                </div>
              </div>

              {/* AI Enhancement - Coming Soon */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-gray-400 font-medium">AI Enhancement</p>
                    <p className="text-gray-600 text-sm">Add captions, effects, and transitions</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded">Coming Soon</span>
                  <div className="w-12 h-6 rounded-full bg-gray-700 relative cursor-not-allowed opacity-50">
                    <div className="w-5 h-5 rounded-full bg-gray-500 absolute left-0.5 top-0.5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex flex-col items-center gap-4">
            <Button
              onClick={handleGenerate}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 hover:opacity-90"
            >
              <Scissors className="w-5 h-5" />
              Generate {selectedClips} Clips
            </Button>
            <p className="text-gray-500 text-sm">
              {isYouTubeUrl(videoUrl) ? 'YouTube video will be downloaded first' : 'Clips will be extracted at evenly spaced intervals'}
            </p>
          </div>

          {/* Info Card */}
          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-start gap-3">
            <Clock className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-medium">Supported Sources</p>
              <p className="text-gray-400 text-sm">
                <strong>Direct URLs:</strong> MP4, MOV, WebM files (recommended)<br />
                <strong>YouTube:</strong> May be limited due to platform restrictions<br />
                <strong>File Upload:</strong> Videos up to 500MB
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AutoClipTool;
