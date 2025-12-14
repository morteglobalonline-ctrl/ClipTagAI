/**
 * Auto Clip Tool - COMING SOON
 * AI-powered video clipping is not yet implemented
 */
import React, { useState } from 'react';
import { Upload, Link as LinkIcon, Scissors, Sparkles, Clock, AlertCircle } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Slider } from '../../ui/slider';
import { ComingSoonBanner } from '../../shared/ComingSoon';

const AutoClipTool = () => {
  const [inputMethod, setInputMethod] = useState('url');
  const [videoUrl, setVideoUrl] = useState('');
  const [clipDuration, setClipDuration] = useState([30]);
  const [selectedClips, setSelectedClips] = useState(5);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Scissors className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Generate Clips with AI</h1>
            <p className="text-gray-400 text-sm">Turn long videos into viral shorts automatically</p>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <ComingSoonBanner message="Auto Clip AI is coming soon" />

      {/* Input Section */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Upload Your Video</h2>
        
        {/* Input Method Toggle */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={inputMethod === 'url' ? 'default' : 'outline'}
            onClick={() => setInputMethod('url')}
            className={inputMethod === 'url' ? 'bg-white text-black' : 'border-white/10 text-gray-400'}
            disabled
          >
            <LinkIcon className="w-4 h-4 mr-2" />
            Video URL
          </Button>
          <Button
            variant={inputMethod === 'upload' ? 'default' : 'outline'}
            onClick={() => setInputMethod('upload')}
            className={inputMethod === 'upload' ? 'bg-white text-black' : 'border-white/10 text-gray-400'}
            disabled
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload File
          </Button>
        </div>

        {inputMethod === 'url' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Paste YouTube, TikTok, or video URL</label>
              <Input
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                disabled
              />
            </div>
          </div>
        ) : (
          <div className="border-2 border-dashed border-white/10 rounded-xl p-12 text-center">
            <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-white font-medium mb-2">Drop your video here</p>
            <p className="text-gray-500 text-sm">or click to browse (MP4, MOV, up to 1GB)</p>
          </div>
        )}
      </div>

      {/* Settings */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Clip Settings</h2>
        
        <div className="space-y-6">
          {/* Clip Duration */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm text-gray-400">Target Clip Duration</label>
              <span className="text-sm text-white font-medium">{clipDuration[0]}s</span>
            </div>
            <Slider
              value={clipDuration}
              onValueChange={setClipDuration}
              min={15}
              max={60}
              step={5}
              className="w-full"
              disabled
            />
            <div className="flex justify-between mt-2">
              <span className="text-xs text-gray-500">15s</span>
              <span className="text-xs text-gray-500">60s</span>
            </div>
          </div>

          {/* Number of Clips */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Number of Clips</label>
            <div className="flex gap-2">
              {[3, 5, 10, 15].map((num) => (
                <Button
                  key={num}
                  variant="outline"
                  className={`border-white/10 ${selectedClips === num ? 'bg-white/10 text-white' : 'text-gray-400'}`}
                  onClick={() => setSelectedClips(num)}
                  disabled
                >
                  {num} clips
                </Button>
              ))}
            </div>
          </div>

          {/* AI Enhancement */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-white font-medium">AI Enhancement</p>
                <p className="text-gray-500 text-sm">Add captions, effects, and transitions</p>
              </div>
            </div>
            <div className="w-12 h-6 rounded-full bg-gray-600 relative cursor-not-allowed">
              <div className="w-5 h-5 rounded-full bg-gray-400 absolute left-0.5 top-0.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Generate Button - Disabled */}
      <div className="flex flex-col items-center gap-4">
        <Button
          disabled
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 opacity-50 cursor-not-allowed"
        >
          <Scissors className="w-5 h-5" />
          Generate Clips
        </Button>
        <div className="flex items-center gap-2 text-yellow-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>AI clip generation is coming soon</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-start gap-3">
        <Clock className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium">How it will work</p>
          <p className="text-gray-400 text-sm">
            Once enabled, our AI will analyze your video to find the most engaging moments 
            and automatically create viral-worthy clips with captions and effects.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AutoClipTool;
