import React, { useState } from 'react';
import { Video, Upload, Sparkles, Play, Image as ImageIcon } from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { voiceOptions } from '../../../data/mock';

const FacelessTool = () => {
  const [script, setScript] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('emma');
  const [selectedStyle, setSelectedStyle] = useState('cinematic');

  const videoStyles = [
    { id: 'cinematic', name: 'Cinematic', desc: 'Movie-like visuals' },
    { id: 'cartoon', name: 'Dark Cartoon', desc: 'Animated style' },
    { id: 'documentary', name: 'Documentary', desc: 'Professional look' },
    { id: 'horror', name: 'Horror', desc: 'Spooky atmosphere' },
  ];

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

      {/* Script Input */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Your Story Script</h2>
        <Textarea
          placeholder="Write your story script here... Our AI will turn it into a professional faceless video with voiceover and visuals."
          value={script}
          onChange={(e) => setScript(e.target.value)}
          className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
        />
        <div className="flex justify-between mt-3">
          <span className="text-xs text-gray-500">{script.length} characters</span>
          <Button variant="ghost" className="text-orange-400 text-sm hover:text-orange-300">
            <Sparkles className="w-4 h-4 mr-1" />
            AI Story Ideas
          </Button>
        </div>
      </div>

      {/* Video Style */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Video Style</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {videoStyles.map((style) => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style.id)}
              className={`p-4 rounded-xl border transition-all ${
                selectedStyle === style.id
                  ? 'border-orange-500 bg-orange-500/10'
                  : 'border-white/10 hover:border-white/20'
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
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Choose Voice</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {voiceOptions.slice(0, 6).map((voice) => (
            <button
              key={voice.id}
              onClick={() => setSelectedVoice(voice.id)}
              className={`p-4 rounded-xl border transition-all text-left ${
                selectedVoice === voice.id
                  ? 'border-orange-500 bg-orange-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white">{voice.name}</span>
                <Play className="w-4 h-4 text-gray-400 hover:text-white cursor-pointer" />
              </div>
              <p className="text-xs text-gray-500">{voice.gender} • {voice.accent}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center">
        <Button 
          disabled={!script}
          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-5 h-5" />
          Generate Faceless Video
        </Button>
      </div>
    </div>
  );
};

export default FacelessTool;
