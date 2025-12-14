/**
 * Text Story Tool - COMING SOON
 * AI story video generation is not yet implemented
 */
import React, { useState } from 'react';
import { FileText, Play, Music, Clock, AlertCircle, Video, Sparkles } from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { ComingSoonBanner } from '../../shared/ComingSoon';
import { voiceOptions, backgroundVideos, musicTracks } from '../../../data/mock';

const TextStoryTool = () => {
  const [script, setScript] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('emma');
  const [selectedBackground, setSelectedBackground] = useState('minecraft');
  const [selectedMusic, setSelectedMusic] = useState('epic');

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Create Text Story</h1>
            <p className="text-gray-400 text-sm">Generate story videos from text</p>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <ComingSoonBanner message="Text Story video generation is coming soon" />

      {/* Script Input */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Your Script</h2>
        <Textarea
          placeholder="Enter your story script here... The AI will generate a video with voiceover, background, and music based on your text."
          value={script}
          onChange={(e) => setScript(e.target.value)}
          className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
          disabled
        />
        <div className="flex justify-between mt-3">
          <span className="text-xs text-gray-500">{script.length} characters</span>
          <Button variant="ghost" className="text-purple-400 text-sm" disabled>
            <Sparkles className="w-4 h-4 mr-1" />
            Generate with AI
          </Button>
        </div>
      </div>

      {/* Voice Selection */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Choose Voice</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {voiceOptions.map((voice) => (
            <button
              key={voice.id}
              disabled
              className={`p-4 rounded-xl border transition-all text-left cursor-not-allowed ${
                selectedVoice === voice.id
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white">{voice.name}</span>
                <Play className="w-4 h-4 text-gray-400" />
              </div>
              <p className="text-xs text-gray-500">{voice.gender} • {voice.accent}</p>
              <p className="text-xs text-gray-400 mt-1">{voice.preview}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Background Video */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Background Video</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {backgroundVideos.map((bg) => (
            <button
              key={bg.id}
              disabled
              className={`p-4 rounded-xl border transition-all cursor-not-allowed ${
                selectedBackground === bg.id
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-white/10'
              }`}
            >
              <div className="aspect-video rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 mb-2 flex items-center justify-center">
                <Play className="w-6 h-6 text-gray-500" />
              </div>
              <p className="font-medium text-white text-sm">{bg.name}</p>
              <p className="text-xs text-gray-500">{bg.category}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Music Selection */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Background Music</h2>
        <div className="space-y-2">
          {musicTracks.map((track) => (
            <button
              key={track.id}
              disabled
              className={`w-full p-4 rounded-xl border transition-all flex items-center gap-4 cursor-not-allowed ${
                selectedMusic === track.id
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-white/10'
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                <Music className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-white">{track.name}</p>
                <p className="text-xs text-gray-500">{track.mood} • {track.duration}</p>
              </div>
              <Play className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button - Disabled */}
      <div className="flex flex-col items-center gap-4">
        <Button 
          disabled
          className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 opacity-50 cursor-not-allowed"
        >
          <Sparkles className="w-5 h-5" />
          Create Story Video
        </Button>
        <div className="flex items-center gap-2 text-yellow-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>Text story video generation is coming soon</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-start gap-3">
        <Clock className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium">How it will work</p>
          <p className="text-gray-400 text-sm">
            Once enabled, you will paste your script and our AI will automatically generate 
            a complete video with voiceover narration, background visuals, and music. 
            Perfect for creating Reddit stories, motivational content, and more.
          </p>
        </div>
      </div>

      {/* Features Preview */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Upcoming Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5">
            <Video className="w-6 h-6 text-green-400 mb-2" />
            <p className="text-white font-medium text-sm">Auto Visuals</p>
            <p className="text-gray-500 text-xs mt-1">AI-matched backgrounds</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Music className="w-6 h-6 text-green-400 mb-2" />
            <p className="text-white font-medium text-sm">Smart Music</p>
            <p className="text-gray-500 text-xs mt-1">Mood-based selection</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <FileText className="w-6 h-6 text-green-400 mb-2" />
            <p className="text-white font-medium text-sm">AI Captions</p>
            <p className="text-gray-500 text-xs mt-1">Auto-generated subtitles</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextStoryTool;
