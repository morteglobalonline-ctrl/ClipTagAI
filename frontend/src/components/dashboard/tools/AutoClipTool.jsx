/**
 * Auto Clip Tool - STABLE VERSION
 * Uses unified job polling from api.js
 */
import React, { useState, useRef, useEffect } from 'react';
import { 
  Scissors, AlertCircle, Download, CheckCircle, 
  Loader2, Upload, Link as LinkIcon, X, Video
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Progress } from '../../ui/progress';
import { Slider } from '../../ui/slider';
import api, { pollJob, getOutputUrl, toolsAPI, videosAPI, ingestAPI, isYouTubeUrl } from '../../../services/api';

const AutoClipTool = () => {
  // Input state
  const [inputMethod, setInputMethod] = useState('url');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // Settings
  const [numClips, setNumClips] = useState(3);
  const [clipDurationMin, setClipDurationMin] = useState(5);
  const [clipDurationMax, setClipDurationMax] = useState(15);
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  
  // Result state
  const [clips, setClips] = useState([]);
  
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

  const canGenerate = () => {
    const hasVideo = inputMethod === 'upload' 
      ? videoFile && videoUrl 
      : videoUrl.trim().length > 0;
    return hasVideo && !isProcessing && !isUploading;
  };

  const handleGenerate = async () => {
    if (!canGenerate()) return;
    
    setError('');
    setClips([]);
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
      
      setStatusMessage('Starting clip extraction...');
      
      // Submit the job
      const response = await toolsAPI.autoClip({
        videoUrl: finalVideoUrl,
        numClips,
        clipDurationMin,
        clipDurationMax,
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
          setStatusMessage(`Extracting clips... ${job.progress}%`);
        } else if (job.status === 'completed') {
          setStatusMessage('Clips generated!');
          setIsProcessing(false);
          
          if (job.output_data && job.output_data.clips) {
            setClips(job.output_data.clips.map(clip => ({
              ...clip,
              downloadUrl: getOutputUrl(clip.download_url || clip.url),
            })));
          }
        } else if (job.status === 'failed') {
          setIsProcessing(false);
          setError(job.error || 'Clip extraction failed');
          setStatusMessage('');
        }
      });
      
    } catch (err) {
      setIsProcessing(false);
      setStatusMessage('');
      setError(err.message || 'Failed to generate clips');
    }
  };

  const handleReset = () => {
    if (stopPollingRef.current) {
      stopPollingRef.current();
    }
    setVideoUrl('');
    setVideoFile(null);
    setClips([]);
    setError('');
    setProgress(0);
    setStatusMessage('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-500/20 rounded-lg">
          <Scissors className="w-6 h-6 text-green-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Auto Clip</h2>
          <p className="text-gray-400 text-sm">Extract best moments from your video</p>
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
      {clips.length > 0 && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-green-400">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">{clips.length} Clips Generated!</span>
          </div>
          
          <div className="grid gap-4">
            {clips.map((clip, idx) => (
              <div key={idx} className="bg-gray-800/50 rounded-lg p-4 flex items-center gap-4">
                <div className="p-2 bg-green-500/20 rounded">
                  <Video className="w-5 h-5 text-green-400" />
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium">Clip {idx + 1}</p>
                  <p className="text-gray-400 text-sm">
                    {clip.start_time}s - {clip.end_time}s ({clip.duration}s)
                  </p>
                </div>
                <Button asChild size="sm" className="bg-green-600 hover:bg-green-700">
                  <a href={clip.downloadUrl} download>
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </a>
                </Button>
              </div>
            ))}
          </div>
          
          <Button onClick={handleReset} variant="outline" className="border-gray-600">
            Generate More Clips
          </Button>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="bg-gray-800/50 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-green-400 animate-spin" />
            <span className="text-white font-medium">Generating Clips</span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-gray-400 text-sm">{statusMessage}</p>
        </div>
      )}

      {/* Input Form */}
      {!isProcessing && clips.length === 0 && (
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
                      ? 'bg-green-600 text-white' 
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
                      ? 'bg-green-600 text-white' 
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
                  accept="video/*"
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
                    className="w-full p-4 border-2 border-dashed border-gray-700 rounded-lg hover:border-green-500 transition-colors text-gray-400 hover:text-white"
                  >
                    {isUploading ? (
                      <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                    ) : (
                      <>
                        <Upload className="w-5 h-5 mx-auto mb-2" />
                        <span className="text-sm">Click to upload video</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Number of Clips: {numClips}
              </label>
              <Slider
                value={[numClips]}
                onValueChange={([v]) => setNumClips(v)}
                min={1}
                max={10}
                step={1}
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Min Duration: {clipDurationMin}s
                </label>
                <Slider
                  value={[clipDurationMin]}
                  onValueChange={([v]) => setClipDurationMin(Math.min(v, clipDurationMax))}
                  min={3}
                  max={30}
                  step={1}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Max Duration: {clipDurationMax}s
                </label>
                <Slider
                  value={[clipDurationMax]}
                  onValueChange={([v]) => setClipDurationMax(Math.max(v, clipDurationMin))}
                  min={5}
                  max={60}
                  step={1}
                />
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={!canGenerate()}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50"
          >
            <Scissors className="w-4 h-4 mr-2" />
            Generate Clips
          </Button>
        </div>
      )}
    </div>
  );
};

export default AutoClipTool;
