/**
 * Split Screen Tool v1.1 - REAL IMPLEMENTATION
 * Creates actual split screen videos using ffmpeg backend
 * Supports: File Upload (mobile-first), Direct URLs, YouTube URLs
 */
import React, { useState, useRef } from 'react';
import { 
  SplitSquareVertical, Loader2, Download, CheckCircle, XCircle, 
  Youtube, Upload, Link as LinkIcon, X, AlertCircle
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Progress } from '../../ui/progress';
import { ComingSoonBadge } from '../../shared/ComingSoon';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || '';

const layoutOptions = [
  { 
    id: 'top_bottom', 
    label: 'Top / Bottom', 
    preview: 'vertical',
    status: 'real',
    description: 'Stack videos vertically'
  },
  { 
    id: 'left_right', 
    label: 'Left / Right', 
    preview: 'horizontal',
    status: 'coming_soon',
    description: 'Side by side layout'
  },
  { 
    id: 'picture_in_picture', 
    label: 'Picture in Picture', 
    preview: 'pip',
    status: 'coming_soon',
    description: 'Overlay small video'
  },
];

// Helper to check YouTube URL
const isYouTubeUrl = (url) => {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
};

// API helper with proper error handling
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}/api${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
    },
  });
  
  // Clone response before reading to avoid "body stream already read" error
  const responseClone = response.clone();
  
  let data;
  try {
    data = await response.json();
  } catch {
    // If JSON parsing fails, try to get text
    const text = await responseClone.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }
  
  if (!response.ok) {
    throw new Error(data.detail || data.message || `Request failed with status ${response.status}`);
  }
  
  return data;
};

const SplitScreenTool = () => {
  const [selectedLayout, setSelectedLayout] = useState('top_bottom');
  
  // Video A (Top) state
  const [videoAMethod, setVideoAMethod] = useState('url'); // 'url' or 'upload'
  const [videoAUrl, setVideoAUrl] = useState('');
  const [videoAFile, setVideoAFile] = useState(null);
  const [videoAUploading, setVideoAUploading] = useState(false);
  const [videoAUploadProgress, setVideoAUploadProgress] = useState(0);
  
  // Video B (Bottom) state
  const [videoBMethod, setVideoBMethod] = useState('url');
  const [videoBUrl, setVideoBUrl] = useState('');
  const [videoBFile, setVideoBFile] = useState(null);
  const [videoBUploading, setVideoBUploading] = useState(false);
  const [videoBUploadProgress, setVideoBUploadProgress] = useState(0);
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  
  // Result state
  const [result, setResult] = useState(null);
  
  const fileInputARef = useRef(null);
  const fileInputBRef = useRef(null);
  const pollIntervalRef = useRef(null);
  
  const selectedLayoutOption = layoutOptions.find(l => l.id === selectedLayout);
  const isLayoutAvailable = selectedLayoutOption?.status === 'real';
  
  // Check if we can create
  const hasVideoA = videoAMethod === 'upload' ? videoAFile : videoAUrl.trim();
  const hasVideoB = videoBMethod === 'upload' ? videoBFile : videoBUrl.trim();
  const canCreate = isLayoutAvailable && hasVideoA && hasVideoB && !isProcessing;

  // Upload a file and return its URL
  const uploadFile = async (file, setUploading, setProgress) => {
    setUploading(true);
    setProgress(0);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Simulate progress (actual XHR progress would require XMLHttpRequest)
      setProgress(30);
      
      const data = await apiRequest('/videos/upload', {
        method: 'POST',
        body: formData,
      });
      
      setProgress(100);
      return data.url || data.file_url;
    } finally {
      setUploading(false);
    }
  };

  // Ingest YouTube URL
  const ingestYouTube = async (url) => {
    const data = await apiRequest('/ingest/youtube', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    return data.media_url;
  };

  // Poll job status
  const pollJobStatus = async (jobId) => {
    try {
      const data = await apiRequest(`/jobs/${jobId}/status`);
      const { status, progress: jobProgress, output_data, error_message } = data;
      
      // Map job progress to overall progress (uploads take 0-40%, processing takes 40-100%)
      const mappedProgress = 40 + Math.floor((jobProgress || 0) * 0.6);
      setProgress(mappedProgress);
      
      if (status === 'running') {
        if (jobProgress < 30) {
          setStatusMessage('Downloading videos...');
        } else if (jobProgress < 80) {
          setStatusMessage('Rendering split screen...');
        } else {
          setStatusMessage('Finalizing...');
        }
      } else if (status === 'completed') {
        clearInterval(pollIntervalRef.current);
        setIsProcessing(false);
        setStatusMessage('Complete!');
        setProgress(100);
        
        if (output_data) {
          const videoUrl = output_data.video_url || output_data.download_url;
          setResult({
            videoUrl: videoUrl?.startsWith('http') ? videoUrl : `${API_BASE_URL}${videoUrl}`,
            duration: output_data.duration,
            fileSize: output_data.file_size,
            resolution: output_data.resolution,
          });
        }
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

  const handleCreate = async () => {
    if (!canCreate) return;
    
    setIsProcessing(true);
    setProgress(0);
    setStatusMessage('Preparing videos...');
    setError('');
    setResult(null);
    
    try {
      let finalTopUrl = '';
      let finalBottomUrl = '';
      
      // Handle Video A
      if (videoAMethod === 'upload' && videoAFile) {
        setStatusMessage('Uploading top video...');
        setProgress(5);
        finalTopUrl = await uploadFile(videoAFile, setVideoAUploading, setVideoAUploadProgress);
        setProgress(15);
      } else if (videoAUrl.trim()) {
        finalTopUrl = videoAUrl.trim();
        if (isYouTubeUrl(finalTopUrl)) {
          setStatusMessage('Downloading top video from YouTube...');
          setProgress(5);
          try {
            finalTopUrl = await ingestYouTube(finalTopUrl);
            setProgress(15);
          } catch (err) {
            if (err.message?.includes('unavailable') || err.message?.includes('503')) {
              throw new Error('YouTube download unavailable. Please use a direct video URL or upload a file.');
            }
            throw err;
          }
        }
      }
      
      // Handle Video B
      if (videoBMethod === 'upload' && videoBFile) {
        setStatusMessage('Uploading bottom video...');
        setProgress(20);
        finalBottomUrl = await uploadFile(videoBFile, setVideoBUploading, setVideoBUploadProgress);
        setProgress(35);
      } else if (videoBUrl.trim()) {
        finalBottomUrl = videoBUrl.trim();
        if (isYouTubeUrl(finalBottomUrl)) {
          setStatusMessage('Downloading bottom video from YouTube...');
          setProgress(20);
          try {
            finalBottomUrl = await ingestYouTube(finalBottomUrl);
            setProgress(35);
          } catch (err) {
            if (err.message?.includes('unavailable') || err.message?.includes('503')) {
              throw new Error('YouTube download unavailable. Please use a direct video URL or upload a file.');
            }
            throw err;
          }
        }
      }
      
      // Create the split screen job
      setStatusMessage('Creating split screen job...');
      setProgress(40);
      
      const jobResponse = await apiRequest('/tools/split-screen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          layout: selectedLayout,
          top_video_url: finalTopUrl,
          bottom_video_url: finalBottomUrl,
        }),
      });
      
      setStatusMessage('Processing videos...');
      
      // Start polling
      pollIntervalRef.current = setInterval(() => pollJobStatus(jobResponse.job_id), 2000);
      
    } catch (err) {
      console.error('Split screen error:', err);
      setError(err.message || 'Failed to create split screen video');
      setStatusMessage('');
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setProgress(0);
    setStatusMessage('');
    setError('');
    setVideoAUrl('');
    setVideoAFile(null);
    setVideoBUrl('');
    setVideoBFile(null);
  };

  const handleFileSelect = (e, setFile, setMethod) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        setError('Please select a video file (MP4, MOV)');
        return;
      }
      setFile(file);
      setMethod('upload');
      setError('');
    }
  };

  const clearFile = (setFile, fileInputRef) => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Render video input section
  const renderVideoInput = (
    label,
    method, setMethod,
    url, setUrl,
    file, setFile,
    uploading, uploadProgress,
    fileInputRef,
    audioNote
  ) => (
    <div className="p-4 sm:p-5 rounded-xl bg-white/[0.02] border border-white/5">
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-medium text-white">{label}</label>
        {audioNote && <span className="text-xs text-gray-500">{audioNote}</span>}
      </div>
      
      {/* Method Toggle - Mobile-friendly large buttons */}
      <div className="flex gap-2 mb-4">
        <Button
          type="button"
          variant={method === 'upload' ? 'default' : 'outline'}
          onClick={() => setMethod('upload')}
          disabled={isProcessing}
          className={`flex-1 py-3 ${method === 'upload' ? 'bg-white text-black' : 'border-white/10 text-gray-400 hover:bg-white/5'}`}
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload
        </Button>
        <Button
          type="button"
          variant={method === 'url' ? 'default' : 'outline'}
          onClick={() => setMethod('url')}
          disabled={isProcessing}
          className={`flex-1 py-3 ${method === 'url' ? 'bg-white text-black' : 'border-white/10 text-gray-400 hover:bg-white/5'}`}
        >
          <LinkIcon className="w-4 h-4 mr-2" />
          URL
        </Button>
      </div>
      
      {method === 'upload' ? (
        <div>
          {file ? (
            <div className="flex items-center justify-between p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
              <div className="flex items-center gap-3 min-w-0">
                <CheckCircle className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium truncate">{file.name}</p>
                  <p className="text-gray-500 text-xs">{(file.size / (1024 * 1024)).toFixed(1)} MB</p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => clearFile(setFile, fileInputRef)}
                disabled={isProcessing}
                className="text-gray-400 hover:text-white flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div
              className="border-2 border-dashed border-white/10 rounded-xl p-6 sm:p-8 text-center cursor-pointer hover:border-white/20 transition-colors active:bg-white/5"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-10 h-10 text-gray-500 mx-auto mb-3" />
              <p className="text-white font-medium mb-1">Tap to upload</p>
              <p className="text-gray-500 text-sm">MP4, MOV up to 500MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/mov,.mp4,.mov"
                onChange={(e) => handleFileSelect(e, setFile, setMethod)}
                className="hidden"
              />
            </div>
          )}
          {uploading && (
            <div className="mt-3">
              <Progress value={uploadProgress} className="h-2" />
              <p className="text-gray-400 text-xs mt-1">Uploading... {uploadProgress}%</p>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="relative">
            <Input
              type="url"
              placeholder="https://example.com/video.mp4"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isProcessing}
              className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 pr-10 py-3 text-base"
            />
            {isYouTubeUrl(url) && (
              <Youtube className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
            )}
          </div>
          {isYouTubeUrl(url) && (
            <p className="text-yellow-400/80 text-xs mt-2 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              YouTube may be limited. Upload or direct URL recommended.
            </p>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24 sm:pb-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
            <SplitSquareVertical className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Split Screen Video</h1>
            <p className="text-gray-400 text-sm">Create engaging split-screen videos</p>
          </div>
        </div>
      </div>

      {/* Layout Selection */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Choose Layout</h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {layoutOptions.map((layout) => {
            const isAvailable = layout.status === 'real';
            return (
              <button
                key={layout.id}
                onClick={() => isAvailable && setSelectedLayout(layout.id)}
                disabled={!isAvailable || isProcessing}
                className={`p-2 sm:p-4 rounded-xl border-2 transition-all relative ${
                  selectedLayout === layout.id && isAvailable
                    ? 'border-blue-500 bg-blue-500/10'
                    : isAvailable
                    ? 'border-white/10 hover:border-white/20 active:bg-white/5'
                    : 'border-white/5 opacity-60 cursor-not-allowed'
                }`}
              >
                {!isAvailable && (
                  <div className="absolute top-1 right-1 sm:top-2 sm:right-2">
                    <ComingSoonBadge />
                  </div>
                )}
                <div className="aspect-[9/16] rounded-lg bg-white/5 mb-2 sm:mb-3 flex items-center justify-center overflow-hidden">
                  {layout.preview === 'vertical' && (
                    <div className="w-full h-full flex flex-col gap-0.5 sm:gap-1 p-0.5 sm:p-1">
                      <div className="flex-1 bg-gradient-to-br from-purple-500/50 to-purple-500/30 rounded" />
                      <div className="flex-1 bg-gradient-to-br from-blue-500/50 to-blue-500/30 rounded" />
                    </div>
                  )}
                  {layout.preview === 'horizontal' && (
                    <div className="w-full h-full flex gap-0.5 sm:gap-1 p-0.5 sm:p-1">
                      <div className="flex-1 bg-gradient-to-br from-purple-500/50 to-purple-500/30 rounded" />
                      <div className="flex-1 bg-gradient-to-br from-blue-500/50 to-blue-500/30 rounded" />
                    </div>
                  )}
                  {layout.preview === 'pip' && (
                    <div className="w-full h-full p-0.5 sm:p-1 relative">
                      <div className="w-full h-full bg-gradient-to-br from-purple-500/50 to-purple-500/30 rounded" />
                      <div className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 w-1/3 h-1/4 bg-gradient-to-br from-blue-500/80 to-blue-500/60 rounded border border-white/20" />
                    </div>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-gray-300 font-medium">{layout.label}</p>
                <p className="text-xs text-gray-500 mt-0.5 sm:mt-1 hidden sm:block">{layout.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Video Inputs */}
      <div className="space-y-4">
        {renderVideoInput(
          'Top Video (A)',
          videoAMethod, setVideoAMethod,
          videoAUrl, setVideoAUrl,
          videoAFile, setVideoAFile,
          videoAUploading, videoAUploadProgress,
          fileInputARef,
          'Audio source'
        )}
        
        {renderVideoInput(
          'Bottom Video (B)',
          videoBMethod, setVideoBMethod,
          videoBUrl, setVideoBUrl,
          videoBFile, setVideoBFile,
          videoBUploading, videoBUploadProgress,
          fileInputBRef,
          null
        )}
      </div>

      {/* Sample Videos Hint */}
      <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
        <p className="text-blue-300 text-sm">
          <strong>Tip:</strong> Test with this sample video:
        </p>
        <p className="text-blue-400/70 text-xs mt-1 font-mono break-all">
          https://www.w3schools.com/html/mov_bbb.mp4
        </p>
      </div>

      {/* Processing Status */}
      {isProcessing && (
        <div className="p-4 sm:p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-center gap-4 mb-4">
            <Loader2 className="w-6 h-6 text-blue-400 animate-spin flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium">{statusMessage}</p>
              <p className="text-blue-300 text-sm">This may take a minute...</p>
            </div>
            <span className="text-blue-400 font-bold">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-300 font-medium">Error</p>
            <p className="text-red-400/80 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="p-4 sm:p-6 rounded-2xl bg-green-500/10 border border-green-500/20">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <div>
              <p className="text-white font-semibold">Split Screen Video Ready!</p>
              <p className="text-green-300/80 text-sm">
                Duration: {result.duration}s • Resolution: {result.resolution}
              </p>
            </div>
          </div>
          
          {/* Video Preview */}
          <div className="aspect-[9/16] max-w-xs mx-auto rounded-xl overflow-hidden bg-black mb-4">
            <video 
              src={result.videoUrl} 
              controls 
              playsInline
              className="w-full h-full object-contain"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a 
              href={result.videoUrl} 
              download="split_screen_video.mp4"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium transition-colors"
            >
              <Download className="w-5 h-5" />
              Download Video
            </a>
            <Button
              variant="outline"
              onClick={handleReset}
              className="border-white/10 text-white hover:bg-white/5 py-3"
            >
              Create Another
            </Button>
          </div>
        </div>
      )}

      {/* Create Button - Fixed on mobile */}
      {!result && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent sm:relative sm:bg-transparent sm:p-0">
          {!isLayoutAvailable && (
            <p className="text-yellow-400 text-sm text-center mb-2">
              Selected layout is coming soon. Only Top / Bottom is available.
            </p>
          )}
          <Button
            onClick={handleCreate}
            disabled={!canCreate}
            className={`w-full sm:w-auto px-8 py-4 text-lg rounded-xl font-semibold flex items-center justify-center gap-2 mx-auto ${
              canCreate 
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:opacity-90 active:opacity-80' 
                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
            }`}
          >
            <SplitSquareVertical className="w-5 h-5" />
            Create Split Screen
          </Button>
        </div>
      )}
    </div>
  );
};

export default SplitScreenTool;
