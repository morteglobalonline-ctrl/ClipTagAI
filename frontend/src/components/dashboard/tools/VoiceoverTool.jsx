import React, { useState } from 'react';
import { Mic, Upload, Play, Pause, Download, Sparkles } from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { Slider } from '../../ui/slider';
import { voiceOptions } from '../../../data/mock';

const VoiceoverTool = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('emma');
  const [speed, setSpeed] = useState([1.0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [generatedAudio, setGeneratedAudio] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedAudio(true);
    }, 2000);
  };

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

      {/* Text Input */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Enter Your Text</h2>
        <Textarea
          placeholder="Type or paste the text you want to convert to speech..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
        />
        <div className="flex justify-between mt-3">
          <span className="text-xs text-gray-500">{text.length} characters</span>
          <span className="text-xs text-gray-500">~{Math.ceil(text.length / 150)} seconds</span>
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
                  ? 'border-violet-500 bg-violet-500/10'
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

      {/* Settings */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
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
          />
          <div className="flex justify-between mt-2">
            <span className="text-xs text-gray-500">0.5x Slow</span>
            <span className="text-xs text-gray-500">2.0x Fast</span>
          </div>
        </div>
      </div>

      {/* Generated Audio */}
      {generatedAudio && (
        <div className="p-6 rounded-2xl bg-violet-500/10 border border-violet-500/20">
          <h2 className="text-lg font-semibold text-white mb-4">Generated Audio</h2>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-white text-black hover:bg-gray-100 rounded-full w-12 h-12 p-0"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </Button>
            <div className="flex-1">
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full" />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">0:15</span>
                <span className="text-xs text-gray-400">0:45</span>
              </div>
            </div>
            <Button variant="outline" className="border-white/10 text-white">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      )}

      {/* Generate Button */}
      <div className="flex justify-center">
        <Button
          onClick={handleGenerate}
          disabled={!text || isGenerating}
          className="bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Voiceover
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default VoiceoverTool;
