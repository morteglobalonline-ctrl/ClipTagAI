import React, { useState } from 'react';
import { Captions, Upload, Link as LinkIcon, Download, Copy, Sparkles } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Textarea } from '../../ui/textarea';

const TranscriptionTool = () => {
  const [inputMethod, setInputMethod] = useState('url');
  const [videoUrl, setVideoUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');

  const handleTranscribe = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setTranscription(`[00:00] Hello and welcome to today's video.
[00:05] In this video, we're going to explore the amazing world of AI video creation.
[00:12] First, let me show you how easy it is to create viral content.
[00:18] All you need to do is upload your script, choose a voice, and let the AI do the rest.
[00:26] The platform will automatically generate professional-looking videos.
[00:32] You can customize everything from the background to the music.
[00:38] Let's dive in and see how it works...`);
    }, 3000);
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

      {/* Input Section */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Upload Video</h2>
        
        {/* Input Method Toggle */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={inputMethod === 'url' ? 'default' : 'outline'}
            onClick={() => setInputMethod('url')}
            className={inputMethod === 'url' ? 'bg-white text-black' : 'border-white/10 text-gray-400'}
          >
            <LinkIcon className="w-4 h-4 mr-2" />
            Video URL
          </Button>
          <Button
            variant={inputMethod === 'upload' ? 'default' : 'outline'}
            onClick={() => setInputMethod('upload')}
            className={inputMethod === 'upload' ? 'bg-white text-black' : 'border-white/10 text-gray-400'}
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
              />
            </div>
          </div>
        ) : (
          <div className="border-2 border-dashed border-white/10 rounded-xl p-12 text-center hover:border-teal-500/50 transition-colors cursor-pointer">
            <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-white font-medium mb-2">Drop your video here</p>
            <p className="text-gray-500 text-sm">MP4, MOV, or audio files up to 500MB</p>
          </div>
        )}
      </div>

      {/* Transcribe Button */}
      {!transcription && (
        <div className="flex justify-center">
          <Button
            onClick={handleTranscribe}
            disabled={!videoUrl || isProcessing}
            className="bg-gradient-to-r from-teal-500 to-green-500 hover:from-teal-600 hover:to-green-600 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Transcribing...
              </>
            ) : (
              <>
                <Captions className="w-5 h-5" />
                Transcribe Video
              </>
            )}
          </Button>
        </div>
      )}

      {/* Transcription Result */}
      {transcription && (
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Transcription Result</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-white/10 text-gray-400">
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </Button>
              <Button variant="outline" size="sm" className="border-white/10 text-gray-400">
                <Download className="w-4 h-4 mr-2" />
                Export SRT
              </Button>
            </div>
          </div>
          <Textarea
            value={transcription}
            readOnly
            className="min-h-[300px] bg-white/5 border-white/10 text-white font-mono text-sm"
          />
        </div>
      )}
    </div>
  );
};

export default TranscriptionTool;
