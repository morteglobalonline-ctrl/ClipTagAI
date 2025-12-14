/**
 * Split Screen Tool - REAL IMPLEMENTATION
 * Creates actual split screen videos using ffmpeg backend
 * Supports: Direct URLs, YouTube URLs
 */
import React, { useState } from 'react';
import { SplitSquareVertical, Loader2, Download, CheckCircle, XCircle, Youtube } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { toolsAPI, jobsAPI, ingestAPI, getOutputUrl, isYouTubeUrl, TOOL_STATUS } from '../../../services/api';
import { ComingSoonBadge } from '../../shared/ComingSoon';

const layoutOptions = [
  { 
    id: 'top_bottom', 
    label: 'Top / Bottom', 
    preview: 'vertical',
    status: TOOL_STATUS.SPLIT_SCREEN_TOP_BOTTOM,
    description: 'Stack videos vertically'
  },
  { 
    id: 'left_right', 
    label: 'Left / Right', 
    preview: 'horizontal',
    status: TOOL_STATUS.SPLIT_SCREEN_LEFT_RIGHT,
    description: 'Side by side layout'
  },
  { 
    id: 'picture_in_picture', 
    label: 'Picture in Picture', 
    preview: 'pip',
    status: TOOL_STATUS.SPLIT_SCREEN_PIP,
    description: 'Overlay small video'
  },
];

const SplitScreenTool = () => {
  const [selectedLayout, setSelectedLayout] = useState('top_bottom');
  const [topVideoUrl, setTopVideoUrl] = useState('');
  const [bottomVideoUrl, setBottomVideoUrl] = useState('');
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  
  // Result state
  const [result, setResult] = useState(null);
  
  const selectedLayoutOption = layoutOptions.find(l => l.id === selectedLayout);
  const isLayoutAvailable = selectedLayoutOption?.status === 'real';
  const canCreate = isLayoutAvailable && topVideoUrl.trim() && bottomVideoUrl.trim() && !isProcessing;

  const handleCreate = async () => {
    if (!canCreate) return;
    
    setIsProcessing(true);
    setProgress(0);
    setStatusMessage('Preparing videos...');
    setError('');
    setResult(null);
    
    try {
      let finalTopUrl = topVideoUrl.trim();
      let finalBottomUrl = bottomVideoUrl.trim();
      
      // Handle YouTube URLs - download them first
      const topIsYoutube = isYouTubeUrl(finalTopUrl);
      const bottomIsYoutube = isYouTubeUrl(finalBottomUrl);
      
      if (topIsYoutube) {
        setStatusMessage('Downloading top video from YouTube...');
        setProgress(5);
        try {
          const ingestResult = await ingestAPI.youtube(finalTopUrl);
          finalTopUrl = ingestResult.media_url;
          setProgress(topIsYoutube && bottomIsYoutube ? 25 : 40);
        } catch (err) {
          const errorMsg = err.response?.data?.detail || err.message;
          if (err.response?.status === 503 || errorMsg.includes('unavailable')) {
            setError('YouTube download unavailable. Please use direct video URLs (MP4) instead.');
          } else {
            setError('Failed to download top video: ' + errorMsg);
          }
          setIsProcessing(false);
          return;
        }
      }
      
      if (bottomIsYoutube) {
        setStatusMessage('Downloading bottom video from YouTube...');
        setProgress(topIsYoutube ? 25 : 5);
        try {
          const ingestResult = await ingestAPI.youtube(finalBottomUrl);
          finalBottomUrl = ingestResult.media_url;
          setProgress(40);
        } catch (err) {
          const errorMsg = err.response?.data?.detail || err.message;
          if (err.response?.status === 503 || errorMsg.includes('unavailable')) {
            setError('YouTube download unavailable. Please use direct video URLs (MP4) instead.');
          } else {
            setError('Failed to download bottom video: ' + errorMsg);
          }
          setIsProcessing(false);
          return;
        }
      }
      
      // Create the split screen job
      setStatusMessage('Creating split screen job...');
      const jobResponse = await toolsAPI.splitScreen({
        layout: selectedLayout,
        topVideoUrl: finalTopUrl,
        bottomVideoUrl: finalBottomUrl,
      });
      
      setStatusMessage('Processing videos...');
      setProgress(50);
      
      // Poll for job completion
      const completedJob = await jobsAPI.pollUntilComplete(
        jobResponse.job_id,
        (status) => {
          const baseProgress = 50;
          const jobProgress = status.progress || 0;
          setProgress(baseProgress + Math.floor(jobProgress / 2));
          
          if (jobProgress < 30) {
            setStatusMessage('Preparing videos...');
          } else if (jobProgress < 80) {
            setStatusMessage('Rendering split screen...');
          } else {
            setStatusMessage('Finalizing...');
          }
        },
        2000,
        90
      );
      
      // Success!
      setResult({
        videoUrl: getOutputUrl(completedJob.output_data.video_url || completedJob.output_data.download_url),
        duration: completedJob.output_data.duration,
        fileSize: completedJob.output_data.file_size,
        resolution: completedJob.output_data.resolution,
      });
      setStatusMessage('Complete!');
      setProgress(100);
      
    } catch (err) {
      console.error('Split screen error:', err);
      setError(err.message || 'Failed to create split screen video');
      setStatusMessage('');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setProgress(0);
    setStatusMessage('');
    setError('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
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
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Choose Layout</h2>
        <div className="grid grid-cols-3 gap-4">
          {layoutOptions.map((layout) => {
            const isAvailable = layout.status === 'real';
            return (
              <button
                key={layout.id}
                onClick={() => isAvailable && setSelectedLayout(layout.id)}
                disabled={!isAvailable || isProcessing}
                className={`p-4 rounded-xl border-2 transition-all relative ${
                  selectedLayout === layout.id && isAvailable
                    ? 'border-blue-500 bg-blue-500/10'
                    : isAvailable
                    ? 'border-white/10 hover:border-white/20'
                    : 'border-white/5 opacity-60 cursor-not-allowed'
                }`}
              >
                {!isAvailable && (
                  <div className="absolute top-2 right-2">
                    <ComingSoonBadge />
                  </div>
                )}
                <div className="aspect-[9/16] rounded-lg bg-white/5 mb-3 flex items-center justify-center overflow-hidden">
                  {layout.preview === 'vertical' && (
                    <div className="w-full h-full flex flex-col gap-1 p-1">
                      <div className="flex-1 bg-gradient-to-br from-purple-500/50 to-purple-500/30 rounded" />
                      <div className="flex-1 bg-gradient-to-br from-blue-500/50 to-blue-500/30 rounded" />
                    </div>
                  )}
                  {layout.preview === 'horizontal' && (
                    <div className="w-full h-full flex gap-1 p-1">
                      <div className="flex-1 bg-gradient-to-br from-purple-500/50 to-purple-500/30 rounded" />
                      <div className="flex-1 bg-gradient-to-br from-blue-500/50 to-blue-500/30 rounded" />
                    </div>
                  )}
                  {layout.preview === 'pip' && (
                    <div className="w-full h-full p-1 relative">
                      <div className="w-full h-full bg-gradient-to-br from-purple-500/50 to-purple-500/30 rounded" />
                      <div className="absolute bottom-2 right-2 w-1/3 h-1/4 bg-gradient-to-br from-blue-500/80 to-blue-500/60 rounded border border-white/20" />
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-300 font-medium">{layout.label}</p>
                <p className="text-xs text-gray-500 mt-1">{layout.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Video Inputs */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Add Your Videos</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Top Video (Video A)</label>
            <div className="relative">
              <Input
                type="url"
                placeholder="https://example.com/video.mp4 or YouTube URL"
                value={topVideoUrl}
                onChange={(e) => setTopVideoUrl(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 pr-10"
                disabled={isProcessing}
              />
              {isYouTubeUrl(topVideoUrl) && (
                <Youtube className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">Audio will be taken from this video</p>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Bottom Video (Video B)</label>
            <div className="relative">
              <Input
                type="url"
                placeholder="https://example.com/video.mp4 or YouTube URL"
                value={bottomVideoUrl}
                onChange={(e) => setBottomVideoUrl(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 pr-10"
                disabled={isProcessing}
              />
              {isYouTubeUrl(bottomVideoUrl) && (
                <Youtube className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
              )}
            </div>
          </div>
        </div>
        
        {/* YouTube Support Info */}
        {(isYouTubeUrl(topVideoUrl) || isYouTubeUrl(bottomVideoUrl)) && (
          <div className="mt-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <p className="text-yellow-300 text-sm flex items-center gap-2">
              <Youtube className="w-4 h-4" />
              <span>YouTube support may be limited. Direct video URLs (MP4) are recommended.</span>
            </p>
          </div>
        )}
        
        {/* Sample Videos Hint */}
        <div className="mt-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <p className="text-blue-300 text-sm">
            <strong>Tip:</strong> Try these sample videos to test:
          </p>
          <p className="text-blue-400/70 text-xs mt-1 font-mono">
            https://www.w3schools.com/html/mov_bbb.mp4
          </p>
        </div>
      </div>

      {/* Processing Status */}
      {isProcessing && (
        <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-center gap-4 mb-4">
            <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
            <div className="flex-1">
              <p className="text-white font-medium">{statusMessage}</p>
              <p className="text-blue-300 text-sm">This may take a minute...</p>
            </div>
            <span className="text-blue-400 font-bold">{progress}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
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
        <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/20">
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
              className="w-full h-full object-contain"
            />
          </div>
          
          <div className="flex gap-3 justify-center">
            <a 
              href={result.videoUrl} 
              download="split_screen_video.mp4"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium transition-colors"
            >
              <Download className="w-5 h-5" />
              Download Video
            </a>
            <Button
              variant="outline"
              onClick={handleReset}
              className="border-white/10 text-white hover:bg-white/5"
            >
              Create Another
            </Button>
          </div>
        </div>
      )}

      {/* Create Button */}
      {!result && !isProcessing && (
        <div className="flex flex-col items-center gap-4">
          {!isLayoutAvailable && (
            <div className="flex items-center gap-2 text-yellow-400 text-sm mb-2">
              <span>Selected layout is coming soon. Only Top / Bottom is available now.</span>
            </div>
          )}
          <Button
            onClick={handleCreate}
            disabled={!canCreate}
            className={`px-12 py-6 text-lg rounded-xl font-semibold flex items-center gap-2 ${
              canCreate 
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:opacity-90' 
                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
            }`}
          >
            <SplitSquareVertical className="w-5 h-5" />
            Create Split Screen
          </Button>
          {(isYouTubeUrl(topVideoUrl) || isYouTubeUrl(bottomVideoUrl)) && (
            <p className="text-gray-500 text-sm">YouTube videos will be downloaded first</p>
          )}
        </div>
      )}
    </div>
  );
};

export default SplitScreenTool;
