/**
 * Faceless Video Tool - COMING SOON
 * AI faceless video generation is not yet implemented
 */
import React, { useState } from 'react';
import { Video, Play, Clock, AlertCircle, Sparkles, Image as ImageIcon, Wand2 } from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { ComingSoonBanner } from '../../shared/ComingSoon';
import { voiceOptions } from '../../../data/mock';

const videoStyles = [
  { id: 'cinematic', name: 'Cinematic', desc: 'Movie-like visuals' },
  { id: 'cartoon', name: 'Dark Cartoon', desc: 'Animated style' },
  { id: 'documentary', name: 'Documentary', desc: 'Professional look' },
  { id: 'horror', name: 'Horror', desc: 'Spooky atmosphere' },
];

const FacelessTool = () => {
  const [script, setScript] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('emma');
  const [selectedStyle, setSelectedStyle] = useState('cinematic');

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
            <Video className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Create Story Videos</h1>
            <p className="text-gray-400 text-sm">Create faceless videos with AI voiceover</p>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <ComingSoonBanner message="Faceless video generation is coming soon" />

      {/* Script Input */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Your Story Script</h2>
        <Textarea
          placeholder="Write your story script here... Our AI will turn it into a professional faceless video with voiceover and visuals."
          value={script}
          onChange={(e) => setScript(e.target.value)}
          className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
          disabled
        />
        <div className="flex justify-between mt-3">
          <span className="text-xs text-gray-500">{script.length} characters</span>
          <Button variant="ghost" className="text-orange-400 text-sm" disabled>
            <Sparkles className="w-4 h-4 mr-1" />
            AI Story Ideas
          </Button>
        </div>
      </div>

      {/* Video Style */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Video Style</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {videoStyles.map((style) => (
            <button
              key={style.id}
              disabled
              className={`p-4 rounded-xl border transition-all cursor-not-allowed ${
                selectedStyle === style.id
                  ? 'border-orange-500 bg-orange-500/10'
                  : 'border-white/10'
              }`}
            >
              <div className="aspect-video rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 mb-2 flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-gray-500" />
              </div>
              <p className="font-medium text-white text-sm">{style.name}</p>
              <p className="text-xs text-gray-500">{style.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Voice Selection */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Choose Voice</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {voiceOptions.slice(0, 6).map((voice) => (
            <button
              key={voice.id}
              disabled
              className={`p-4 rounded-xl border transition-all text-left cursor-not-allowed ${
                selectedVoice === voice.id
                  ? 'border-orange-500 bg-orange-500/10'
                  : 'border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white">{voice.name}</span>
                <Play className="w-4 h-4 text-gray-400" />
              </div>
              <p className="text-xs text-gray-500">{voice.gender} • {voice.accent}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button - Disabled */}
      <div className="flex flex-col items-center gap-4">
        <Button 
          disabled
          className="bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 opacity-50 cursor-not-allowed"
        >
          <Sparkles className="w-5 h-5" />
          Generate Faceless Video
        </Button>
        <div className="flex items-center gap-2 text-yellow-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>Faceless video generation is coming soon</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-start gap-3">
        <Clock className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium">How it will work</p>
          <p className="text-gray-400 text-sm">
            Once enabled, our AI will take your script and automatically generate 
            a complete faceless video with AI narration, matching visuals, and 
            professional editing. Perfect for YouTube, TikTok, and Instagram.
          </p>
        </div>
      </div>

      {/* Features Preview */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Upcoming Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5">
            <Wand2 className="w-6 h-6 text-orange-400 mb-2" />
            <p className="text-white font-medium text-sm">AI Visuals</p>
            <p className="text-gray-500 text-xs mt-1">Auto-generated imagery</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Video className="w-6 h-6 text-orange-400 mb-2" />
            <p className="text-white font-medium text-sm">Multiple Styles</p>
            <p className="text-gray-500 text-xs mt-1">Horror, documentary & more</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Sparkles className="w-6 h-6 text-orange-400 mb-2" />
            <p className="text-white font-medium text-sm">Smart Editing</p>
            <p className="text-gray-500 text-xs mt-1">Auto cuts & transitions</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacelessTool;
