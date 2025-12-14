/**
 * Voiceover Tool - COMING SOON
 * AI voiceover generation is not yet implemented
 */
import React, { useState } from 'react';
import { Mic, Play, Clock, AlertCircle, Volume2, Languages } from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { Slider } from '../../ui/slider';
import { ComingSoonBanner } from '../../shared/ComingSoon';
import { voiceOptions } from '../../../data/mock';

const VoiceoverTool = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('emma');
  const [speed, setSpeed] = useState([1.0]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
            <Mic className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Voiceover</h1>
            <p className="text-gray-400 text-sm">Generate natural AI voiceovers</p>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <ComingSoonBanner message="AI Voiceover generation is coming soon" />

      {/* Text Input */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Enter Your Text</h2>
        <Textarea
          placeholder="Type or paste the text you want to convert to speech..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
          disabled
        />
        <div className="flex justify-between mt-3">
          <span className="text-xs text-gray-500">{text.length} characters</span>
          <span className="text-xs text-gray-500">~{Math.ceil(text.length / 150)} seconds</span>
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
                  ? 'border-violet-500 bg-violet-500/10'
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

      {/* Settings */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Voice Settings</h2>
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm text-gray-400">Speaking Speed</label>
            <span className="text-sm text-white font-medium">{speed[0].toFixed(1)}x</span>
          </div>
          <Slider
            value={speed}
            onValueChange={setSpeed}
            min={0.5}
            max={2.0}
            step={0.1}
            className="w-full"
            disabled
          />
          <div className="flex justify-between mt-2">
            <span className="text-xs text-gray-500">0.5x Slow</span>
            <span className="text-xs text-gray-500">2.0x Fast</span>
          </div>
        </div>
      </div>

      {/* Generate Button - Disabled */}
      <div className="flex flex-col items-center gap-4">
        <Button
          disabled
          className="bg-gradient-to-r from-violet-500 to-purple-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 opacity-50 cursor-not-allowed"
        >
          <Mic className="w-5 h-5" />
          Generate Voiceover
        </Button>
        <div className="flex items-center gap-2 text-yellow-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>AI voiceover generation is coming soon</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-start gap-3">
        <Clock className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium">How it will work</p>
          <p className="text-gray-400 text-sm">
            Once enabled, you will be able to convert any text to natural-sounding speech 
            using AI voices. Choose from multiple voices, accents, and adjust speed to 
            create the perfect voiceover for your videos.
          </p>
        </div>
      </div>

      {/* Features Preview */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Upcoming Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5">
            <Volume2 className="w-6 h-6 text-violet-400 mb-2" />
            <p className="text-white font-medium text-sm">Natural Voices</p>
            <p className="text-gray-500 text-xs mt-1">Ultra-realistic AI speech</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Languages className="w-6 h-6 text-violet-400 mb-2" />
            <p className="text-white font-medium text-sm">Multi-language</p>
            <p className="text-gray-500 text-xs mt-1">30+ languages & accents</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Mic className="w-6 h-6 text-violet-400 mb-2" />
            <p className="text-white font-medium text-sm">Voice Cloning</p>
            <p className="text-gray-500 text-xs mt-1">Clone your own voice</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceoverTool;
