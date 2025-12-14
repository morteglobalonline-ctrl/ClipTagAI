/**
 * Split Screen Tool - STABLE VERSION
 * Uses unified job polling from api.js
 */
import React, { useState, useRef, useEffect } from 'react';
import { 
  SplitSquareVertical, Loader2, Download, CheckCircle, 
  Upload, Link as LinkIcon, X, AlertCircle
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Progress } from '../../ui/progress';
import { ComingSoonBadge } from '../../shared/ComingSoon';
import api, { pollJob, getOutputUrl, toolsAPI, videosAPI, ingestAPI, isYouTubeUrl } from '../../../services/api';

const layoutOptions = [
  { 
    id: 'top_bottom', 
    label: 'Top / Bottom', 
    preview: 'vertical',
    status: 'active',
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

const SplitScreenTool = () => {
  const [selectedLayout, setSelectedLayout] = useState('top_bottom');
  
  // Video A (Top) state
  const [videoAMethod, setVideoAMethod] = useState('url');
  const [videoAUrl, setVideoAUrl] = useState('');
  const [videoAFile, setVideoAFile] = useState(null);
  const [videoAUploading, setVideoAUploading] = useState(false);
  
  // Video B (Bottom) state
  const [videoBMethod, setVideoBMethod] = useState('url');
  const [videoBUrl, setVideoBUrl] = useState('');
  const [videoBFile, setVideoBFile] = useState(null);
  const [videoBUploading, setVideoBUploading] = useState(false);
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  
  // Result state
  const [result, setResult] = useState(null);
  
  const fileInputARef = useRef(null);
  const fileInputBRef = useRef(null);
  const stopPollingRef = useRef(null);

  // Check if layout is available
  const isLayoutAvailable = (layoutId) => {
    const layout = layoutOptions.find(l => l.id === layoutId);
    return layout?.status === 'active';
  };

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (stopPollingRef.current) {
        stopPollingRef.current();
      }
    };
  }, []);

  // Handle file upload
  const handleFileUpload = async (file, position) => {
    if (position === 'A') {
      setVideoAUploading(true);
      setVideoAFile(file);
    } else {
      setVideoBUploading(true);
      setVideoBFile(file);
    }

    try {
      const response = await videosAPI.upload(file);
      const uploadedUrl = response.url;
      
      if (position === 'A') {
        setVideoAUrl(uploadedUrl);
        setVideoAUploading(false);
      } else {
        setVideoBUrl(uploadedUrl);
        setVideoBUploading(false);
      }
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
      if (position === 'A') {
        setVideoAUploading(false);
        setVideoAFile(null);
      } else {
        setVideoBUploading(false);
        setVideoBFile(null);
      }
    }
  };

  // Handle YouTube URL ingestion
  const handleYouTubeIngest = async (url, position) => {
    if (position === 'A') {
      setVideoAUploading(true);
    } else {
      setVideoBUploading(true);
    }
    
    setStatusMessage('Downloading YouTube video...');
    
    try {
      const response = await ingestAPI.youtube(url);
      const mediaUrl = response.media_url;
      
      if (position === 'A') {
        setVideoAUrl(mediaUrl);
        setVideoAUploading(false);
      } else {
        setVideoBUrl(mediaUrl);
        setVideoBUploading(false);
      }
      setStatusMessage('');
    } catch (err) {
      setError(`YouTube download failed: ${err.message}`);
      if (position === 'A') {
        setVideoAUploading(false);
      } else {
        setVideoBUploading(false);
      }
      setStatusMessage('');
    }
  };

  // Check if we can create split screen
  const canCreate = () => {
    if (!isLayoutAvailable(selectedLayout)) return false;
    
    const hasVideoA = videoAMethod === 'upload' 
      ? videoAFile && videoAUrl 
      : videoAUrl.trim().length > 0;
    
    const hasVideoB = videoBMethod === 'upload'
      ? videoBFile && videoBUrl
      : videoBUrl.trim().length > 0;
    
    return hasVideoA && hasVideoB && !isProcessing && !videoAUploading && !videoBUploading;
  };

  // Handle create split screen
  const handleCreate = async () => {
    if (!canCreate()) return;
    
    setError('');
    setResult(null);
    setIsProcessing(true);
    setProgress(0);
    setStatusMessage('Preparing videos...');
    
    try {
      let finalVideoAUrl = videoAUrl;
      let finalVideoBUrl = videoBUrl;
      
      // Handle YouTube URLs for Video A
      if (videoAMethod === 'url' && isYouTubeUrl(videoAUrl)) {
        setStatusMessage('Downloading YouTube video (Top)...');
        const ingestResponse = await ingestAPI.youtube(videoAUrl);
        finalVideoAUrl = ingestResponse.media_url;
      }
      
      // Handle YouTube URLs for Video B
      if (videoBMethod === 'url' && isYouTubeUrl(videoBUrl)) {
        setStatusMessage('Downloading YouTube video (Bottom)...');
        const ingestResponse = await ingestAPI.youtube(videoBUrl);
        finalVideoBUrl = ingestResponse.media_url;
      }
      
      setStatusMessage('Creating split screen video...');
      
      // Submit the job
      const response = await toolsAPI.splitScreen({
        layout: selectedLayout,
        topVideoUrl: finalVideoAUrl,
        bottomVideoUrl: finalVideoBUrl,
      });
      
      const { job_id } = response;
      
      if (!job_id) {
        throw new Error('No job_id returned from server');
      }
      
      // Use unified job polling
      stopPollingRef.current = pollJob(job_id, (job) => {
        setProgress(job.progress);
        
        if (job.status === 'queued' || job.status === 'running') {
          if (job.progress < 30) {
            setStatusMessage('Downloading videos...');
          } else if (job.progress < 80) {
            setStatusMessage('Processing split screen...');
          } else {
            setStatusMessage('Encoding final video...');
          }
        } else if (job.status === 'completed') {
          setStatusMessage('Split screen created!');
          setIsProcessing(false);
          
          if (job.output_data) {
            const outputUrl = job.output_data.download_url || job.output_data.output_url;
            setResult({
              outputUrl: getOutputUrl(outputUrl),
              layout: selectedLayout,
            });
          }
        } else if (job.status === 'failed') {
          setIsProcessing(false);
          setError(job.error || 'Split screen creation failed');
          setStatusMessage('');
        }
      });
      
    } catch (err) {
      setIsProcessing(false);
      setStatusMessage('');
      setError(err.message || 'Failed to create split screen');
    }
  };

  const handleReset = () => {
    if (stopPollingRef.current) {
      stopPollingRef.current();
    }
    setVideoAUrl('');
    setVideoAFile(null);
    setVideoBUrl('');
    setVideoBFile(null);
    setResult(null);
    setError('');
    setProgress(0);
    setStatusMessage('');
  };

  // Video input component
  const VideoInput = ({ position, method, setMethod, url, setUrl, file, setFile, uploading, fileInputRef }) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">
          Video {position} ({position === 'A' ? 'Top' : 'Bottom'})
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => setMethod('url')}
            className={`px-3 py-1 text-xs rounded ${
              method === 'url' 
                ? 'bg-purple-600 text-white' 
                : 'bg-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            <LinkIcon className="w-3 h-3 inline mr-1" />
            URL
          </button>
          <button
            onClick={() => setMethod('upload')}
            className={`px-3 py-1 text-xs rounded ${
              method === 'upload' 
                ? 'bg-purple-600 text-white' 
                : 'bg-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            <Upload className="w-3 h-3 inline mr-1" />
            Upload
          </button>
        </div>
      </div>

      {method === 'url' ? (
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter video URL (MP4, MOV, or YouTube)"
          className="bg-gray-800/50 border-gray-700"
          disabled={isProcessing}
        />
      ) : (
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              const f = e.target.files[0];
              if (f) handleFileUpload(f, position);
            }}
            accept="video/*"
            className="hidden"
          />
          {file ? (
            <div className="flex items-center gap-2 bg-gray-800/50 rounded-lg p-3 border border-gray-700">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm text-gray-300 truncate flex-1">{file.name}</span>
              <button
                onClick={() => {
                  setFile(null);
                  setUrl('');
                }}
                className="text-gray-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || isProcessing}
              className="w-full p-4 border-2 border-dashed border-gray-700 rounded-lg hover:border-purple-500 transition-colors text-gray-400 hover:text-white"
            >
              {uploading ? (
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
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-500/20 rounded-lg">
          <SplitSquareVertical className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Split Screen</h2>
          <p className="text-gray-400 text-sm">Combine two videos into one</p>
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
            <span className="font-medium">Split Screen Video Created!</span>
          </div>
          
          {/* Video Preview */}
          <div className="bg-gray-800/50 rounded-lg overflow-hidden">
            <video
              src={result.outputUrl}
              controls
              className="w-full max-h-[400px]"
            />
          </div>
          
          {/* Actions */}
          <div className="flex gap-3">
            <Button
              asChild
              className="bg-blue-600 hover:bg-blue-700"
            >
              <a href={result.outputUrl} download>
                <Download className="w-4 h-4 mr-2" />
                Download MP4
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
            <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            <span className="text-white font-medium">Creating Split Screen</span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-gray-400 text-sm">{statusMessage}</p>
        </div>
      )}

      {/* Input Form - only show when not processing and no result */}
      {!isProcessing && !result && (
        <div className="space-y-6">
          {/* Layout Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Layout Style
            </label>
            <div className="grid grid-cols-3 gap-3">
              {layoutOptions.map((layout) => (
                <button
                  key={layout.id}
                  onClick={() => {
                    if (layout.status === 'active') {
                      setSelectedLayout(layout.id);
                    }
                  }}
                  disabled={layout.status !== 'active'}
                  className={`relative p-4 rounded-lg border text-center transition-colors ${
                    selectedLayout === layout.id && layout.status === 'active'
                      ? 'border-blue-500 bg-blue-500/20'
                      : layout.status === 'active'
                      ? 'border-gray-700 hover:border-gray-600'
                      : 'border-gray-800 opacity-50 cursor-not-allowed'
                  }`}
                >
                  {layout.status === 'coming_soon' && (
                    <div className="absolute top-1 right-1">
                      <ComingSoonBadge small />
                    </div>
                  )}
                  
                  {/* Layout Preview */}
                  <div className="w-12 h-12 mx-auto mb-2 border border-gray-600 rounded overflow-hidden">
                    {layout.preview === 'vertical' && (
                      <div className="h-full flex flex-col">
                        <div className="flex-1 bg-blue-500/30 border-b border-gray-600" />
                        <div className="flex-1 bg-purple-500/30" />
                      </div>
                    )}
                    {layout.preview === 'horizontal' && (
                      <div className="h-full flex">
                        <div className="flex-1 bg-blue-500/30 border-r border-gray-600" />
                        <div className="flex-1 bg-purple-500/30" />
                      </div>
                    )}
                    {layout.preview === 'pip' && (
                      <div className="h-full relative bg-blue-500/30">
                        <div className="absolute bottom-1 right-1 w-4 h-3 bg-purple-500/50 rounded-sm" />
                      </div>
                    )}
                  </div>
                  
                  <div className={`text-sm font-medium ${
                    layout.status === 'active' ? 'text-white' : 'text-gray-500'
                  }`}>
                    {layout.label}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {layout.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Video Inputs */}
          <VideoInput
            position="A"
            method={videoAMethod}
            setMethod={setVideoAMethod}
            url={videoAUrl}
            setUrl={setVideoAUrl}
            file={videoAFile}
            setFile={setVideoAFile}
            uploading={videoAUploading}
            fileInputRef={fileInputARef}
          />

          <VideoInput
            position="B"
            method={videoBMethod}
            setMethod={setVideoBMethod}
            url={videoBUrl}
            setUrl={setVideoBUrl}
            file={videoBFile}
            setFile={setVideoBFile}
            uploading={videoBUploading}
            fileInputRef={fileInputBRef}
          />

          {/* Create Button */}
          <Button
            onClick={handleCreate}
            disabled={!canCreate()}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            <SplitSquareVertical className="w-4 h-4 mr-2" />
            Create Split Screen
          </Button>
        </div>
      )}
    </div>
  );
};

export default SplitScreenTool;
