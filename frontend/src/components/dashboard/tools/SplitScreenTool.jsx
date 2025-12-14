/**
 * Split Screen Tool - v1.0 STABLE (URL-only)
 * Uploads temporarily disabled for stabilization
 */
import React, { useState, useRef, useEffect } from 'react';
import { 
  SplitSquareVertical, Loader2, Download, CheckCircle, 
  AlertCircle, AlertTriangle, Link as LinkIcon
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Progress } from '../../ui/progress';
import { ComingSoonBadge } from '../../shared/ComingSoon';
import { pollJob, getOutputUrl, toolsAPI, isYouTubeUrl, ingestAPI } from '../../../services/api';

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
  
  // Video URLs (URL-only mode for v1.0)
  const [videoAUrl, setVideoAUrl] = useState('');
  const [videoBUrl, setVideoBUrl] = useState('');
  
  // YouTube ingestion state
  const [isIngestingA, setIsIngestingA] = useState(false);
  const [isIngestingB, setIsIngestingB] = useState(false);
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  
  // Result state
  const [result, setResult] = useState(null);
  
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

  // Check if we can create split screen
  const canCreate = () => {
    if (!isLayoutAvailable(selectedLayout)) return false;
    const hasVideoA = videoAUrl.trim().length > 0;
    const hasVideoB = videoBUrl.trim().length > 0;
    return hasVideoA && hasVideoB && !isProcessing && !isIngestingA && !isIngestingB;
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
      if (isYouTubeUrl(videoAUrl)) {
        setStatusMessage('Downloading YouTube video (Top)...');
        setIsIngestingA(true);
        try {
          const ingestResponse = await ingestAPI.youtube(videoAUrl);
          finalVideoAUrl = ingestResponse.media_url;
        } finally {
          setIsIngestingA(false);
        }
      }
      
      // Handle YouTube URLs for Video B
      if (isYouTubeUrl(videoBUrl)) {
        setStatusMessage('Downloading YouTube video (Bottom)...');
        setIsIngestingB(true);
        try {
          const ingestResponse = await ingestAPI.youtube(videoBUrl);
          finalVideoBUrl = ingestResponse.media_url;
        } finally {
          setIsIngestingB(false);
        }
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
    setVideoBUrl('');
    setResult(null);
    setError('');
    setProgress(0);
    setStatusMessage('');
  };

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

      {/* v1.0 Stabilization Banner */}
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-yellow-400 font-medium text-sm">v1.0 Stabilization Mode</p>
          <p className="text-gray-400 text-sm">
            Uploads are temporarily disabled. Please use direct MP4/MOV URLs or YouTube links.
          </p>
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
            <Button asChild className="bg-blue-600 hover:bg-blue-700">
              <a href={result.outputUrl} download>
                <Download className="w-4 h-4 mr-2" />
                Download MP4
              </a>
            </Button>
            <Button onClick={handleReset} variant="outline" className="border-gray-600">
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

          {/* Video A (Top) URL Input */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <LinkIcon className="w-4 h-4" />
              Video A (Top)
            </label>
            <Input
              value={videoAUrl}
              onChange={(e) => setVideoAUrl(e.target.value)}
              placeholder="Enter video URL (MP4, MOV, or YouTube)"
              className="bg-gray-800/50 border-gray-700"
              disabled={isProcessing}
            />
            {isYouTubeUrl(videoAUrl) && (
              <p className="text-yellow-400 text-xs">
                ⚠️ YouTube downloads may be limited on some servers
              </p>
            )}
          </div>

          {/* Video B (Bottom) URL Input */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <LinkIcon className="w-4 h-4" />
              Video B (Bottom)
            </label>
            <Input
              value={videoBUrl}
              onChange={(e) => setVideoBUrl(e.target.value)}
              placeholder="Enter video URL (MP4, MOV, or YouTube)"
              className="bg-gray-800/50 border-gray-700"
              disabled={isProcessing}
            />
            {isYouTubeUrl(videoBUrl) && (
              <p className="text-yellow-400 text-xs">
                ⚠️ YouTube downloads may be limited on some servers
              </p>
            )}
          </div>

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
