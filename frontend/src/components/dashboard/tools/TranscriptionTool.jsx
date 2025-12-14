/**
 * Transcription Tool - COMING SOON
 * AI transcription is not yet implemented
 */
import React, { useState } from 'react';
import { Captions, Upload, Link as LinkIcon, Clock, AlertCircle, FileText } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { ComingSoonBanner } from '../../shared/ComingSoon';

const TranscriptionTool = () => {
  const [inputMethod, setInputMethod] = useState('url');
  const [videoUrl, setVideoUrl] = useState('');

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

      {/* Coming Soon Banner */}
      <ComingSoonBanner message="AI Transcription is coming soon" />

      {/* Input Section */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Upload Video</h2>
        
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
              <label className="block text-sm text-gray-400 mb-2">Paste video URL</label>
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
            <p className="text-gray-500 text-sm">MP4, MOV, or audio files up to 500MB</p>
          </div>
        )}
      </div>

      {/* Transcribe Button - Disabled */}
      <div className="flex flex-col items-center gap-4">
        <Button
          disabled
          className="bg-gradient-to-r from-teal-500 to-green-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 opacity-50 cursor-not-allowed"
        >
          <Captions className="w-5 h-5" />
          Transcribe Video
        </Button>
        <div className="flex items-center gap-2 text-yellow-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>AI transcription is coming soon</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-start gap-3">
        <Clock className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium">How it will work</p>
          <p className="text-gray-400 text-sm">
            Once enabled, our AI will analyze your video's audio and generate accurate 
            transcripts with timestamps. You'll be able to export as SRT, VTT, or plain text.
          </p>
        </div>
      </div>

      {/* Features Preview */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Upcoming Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5">
            <FileText className="w-6 h-6 text-teal-400 mb-2" />
            <p className="text-white font-medium text-sm">Multiple Formats</p>
            <p className="text-gray-500 text-xs mt-1">Export as SRT, VTT, TXT</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Captions className="w-6 h-6 text-teal-400 mb-2" />
            <p className="text-white font-medium text-sm">Timestamps</p>
            <p className="text-gray-500 text-xs mt-1">Word-level timing</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Clock className="w-6 h-6 text-teal-400 mb-2" />
            <p className="text-white font-medium text-sm">Multi-language</p>
            <p className="text-gray-500 text-xs mt-1">50+ languages supported</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranscriptionTool;
