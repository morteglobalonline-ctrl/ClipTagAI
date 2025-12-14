import React, { useState } from 'react';
import { FileText, Sparkles, Play, Music, ChevronDown } from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { voiceOptions, backgroundVideos, musicTracks } from '../../../data/mock';

const TextStoryTool = () => {
  const [script, setScript] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('emma');
  const [selectedBackground, setSelectedBackground] = useState('minecraft');
  const [selectedMusic, setSelectedMusic] = useState('epic');
  const [showVoices, setShowVoices] = useState(false);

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

      {/* Script Input */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Your Script</h2>
        <Textarea
          placeholder="Enter your story script here... The AI will generate a video with voiceover, background, and music based on your text."
          value={script}
          onChange={(e) => setScript(e.target.value)}
          className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
        />
        <div className="flex justify-between mt-3">
          <span className="text-xs text-gray-500">{script.length} characters</span>
          <Button variant="ghost" className="text-purple-400 text-sm hover:text-purple-300">
            <Sparkles className="w-4 h-4 mr-1" />
            Generate with AI
          </Button>
        </div>
      </div>

      {/* Voice Selection */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Choose Voice</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {voiceOptions.map((voice) => (
            <button
              key={voice.id}
              onClick={() => setSelectedVoice(voice.id)}
              className={`p-4 rounded-xl border transition-all text-left ${
                selectedVoice === voice.id
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white">{voice.name}</span>
                <Play className="w-4 h-4 text-gray-400 hover:text-white cursor-pointer" />
              </div>
              <p className="text-xs text-gray-500">{voice.gender} • {voice.accent}</p>
              <p className="text-xs text-gray-400 mt-1">{voice.preview}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Background Video */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Background Video</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {backgroundVideos.map((bg) => (
            <button
              key={bg.id}
              onClick={() => setSelectedBackground(bg.id)}
              className={`p-4 rounded-xl border transition-all ${
                selectedBackground === bg.id
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-white/10 hover:border-white/20'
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
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Background Music</h2>
        <div className="space-y-2">
          {musicTracks.map((track) => (
            <button
              key={track.id}
              onClick={() => setSelectedMusic(track.id)}
              className={`w-full p-4 rounded-xl border transition-all flex items-center gap-4 ${
                selectedMusic === track.id
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                <Music className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-white">{track.name}</p>
                <p className="text-xs text-gray-500">{track.mood} • {track.duration}</p>
              </div>
              <Play className="w-5 h-5 text-gray-400 hover:text-white" />
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center">
        <Button 
          disabled={!script}
          className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-5 h-5" />
          Create Story Video
        </Button>
      </div>
    </div>
  );
};

export default TextStoryTool;
