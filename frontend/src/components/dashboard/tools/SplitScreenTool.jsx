import React, { useState } from 'react';
import { SplitSquareVertical, Upload, Play, ChevronRight, Sparkles } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';

const layoutOptions = [
  { id: 'top-bottom', label: 'Top / Bottom', preview: 'vertical' },
  { id: 'left-right', label: 'Left / Right', preview: 'horizontal' },
  { id: 'pip', label: 'Picture in Picture', preview: 'pip' },
];

const SplitScreenTool = () => {
  const [selectedLayout, setSelectedLayout] = useState('top-bottom');
  const [topVideo, setTopVideo] = useState('');
  const [bottomVideo, setBottomVideo] = useState('');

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
          {layoutOptions.map((layout) => (
            <button
              key={layout.id}
              onClick={() => setSelectedLayout(layout.id)}
              className={`p-4 rounded-xl border-2 transition-all ${
                selectedLayout === layout.id
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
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
            </button>
          ))}
        </div>
      </div>

      {/* Video Inputs */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Add Your Videos</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Top/Left Video</label>
            <div className="flex gap-2">
              <Input
                type="url"
                placeholder="Paste video URL or upload"
                value={topVideo}
                onChange={(e) => setTopVideo(e.target.value)}
                className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
              <Button variant="outline" className="border-white/10 text-gray-400">
                <Upload className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Bottom/Right Video</label>
            <div className="flex gap-2">
              <Input
                type="url"
                placeholder="Paste video URL or upload"
                value={bottomVideo}
                onChange={(e) => setBottomVideo(e.target.value)}
                className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
              <Button variant="outline" className="border-white/10 text-gray-400">
                <Upload className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Preview</h2>
        <div className="aspect-[9/16] max-w-xs mx-auto rounded-xl bg-[#0a0a0b] border border-white/10 overflow-hidden">
          <div className="w-full h-full flex flex-col gap-1 p-1">
            <div className="flex-1 bg-gradient-to-br from-gray-800 to-gray-900 rounded flex items-center justify-center">
              <Play className="w-8 h-8 text-gray-500" />
            </div>
            <div className="flex-1 bg-gradient-to-br from-gray-800 to-gray-900 rounded flex items-center justify-center">
              <Play className="w-8 h-8 text-gray-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center">
        <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Create Split Screen
        </Button>
      </div>
    </div>
  );
};

export default SplitScreenTool;
