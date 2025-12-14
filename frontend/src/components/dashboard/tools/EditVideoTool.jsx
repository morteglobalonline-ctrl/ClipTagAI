import React, { useState } from 'react';
import { Film, Upload, Play, Scissors, Type, Music, Volume2, Download, Undo, Redo, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '../../ui/button';
import { Slider } from '../../ui/slider';

const EditVideoTool = () => {
  const [hasVideo, setHasVideo] = useState(false);
  const [volume, setVolume] = useState([80]);
  const [playbackPosition, setPlaybackPosition] = useState([30]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center">
            <Film className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Edit a Video</h1>
            <p className="text-gray-400 text-sm">Fine-tune your videos with our editor</p>
          </div>
        </div>
      </div>

      {!hasVideo ? (
        /* Upload Section */
        <div 
          className="border-2 border-dashed border-white/10 rounded-2xl p-16 text-center hover:border-indigo-500/50 transition-colors cursor-pointer"
          onClick={() => setHasVideo(true)}
        >
          <Upload className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <p className="text-white font-semibold text-lg mb-2">Drop your video here to edit</p>
          <p className="text-gray-500 text-sm">or click to browse (MP4, MOV, WebM)</p>
        </div>
      ) : (
        /* Editor Interface */
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <Undo className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <Redo className="w-4 h-4" />
              </Button>
              <div className="w-px h-6 bg-white/10 mx-2" />
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-gray-400 text-sm">100%</span>
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>
            <Button className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>

          {/* Main Editor Area */}
          <div className="grid grid-cols-4 gap-4">
            {/* Tools Panel */}
            <div className="col-span-1 p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Tools</p>
              {[
                { icon: Scissors, label: 'Cut' },
                { icon: Type, label: 'Text' },
                { icon: Music, label: 'Music' },
                { icon: Volume2, label: 'Audio' },
              ].map((tool) => (
                <button
                  key={tool.label}
                  className="w-full flex items-center gap-3 p-3 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all text-left"
                >
                  <tool.icon className="w-5 h-5" />
                  <span className="text-sm">{tool.label}</span>
                </button>
              ))}
            </div>

            {/* Preview */}
            <div className="col-span-2">
              <div className="aspect-[9/16] max-h-[500px] mx-auto rounded-xl bg-[#0a0a0b] border border-white/10 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 cursor-pointer hover:bg-white/20 transition-all">
                    <Play className="w-6 h-6 text-white ml-1" />
                  </div>
                  <p className="text-gray-500 text-sm">Preview your edited video</p>
                </div>
              </div>
            </div>

            {/* Properties Panel */}
            <div className="col-span-1 p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Properties</p>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Volume</label>
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-4 h-4 text-gray-500" />
                    <Slider
                      value={volume}
                      onValueChange={setVolume}
                      max={100}
                      className="flex-1"
                    />
                    <span className="text-sm text-gray-400 w-8">{volume}%</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Speed</label>
                  <div className="flex gap-2">
                    {['0.5x', '1x', '1.5x', '2x'].map((speed) => (
                      <button
                        key={speed}
                        className={`px-3 py-1 rounded-lg text-xs ${
                          speed === '1x' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                      >
                        {speed}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-4 mb-4">
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <Play className="w-5 h-5" />
              </Button>
              <span className="text-sm text-gray-400">00:00:30 / 00:01:45</span>
            </div>
            <div className="relative">
              <Slider
                value={playbackPosition}
                onValueChange={setPlaybackPosition}
                max={100}
                className="w-full"
              />
              {/* Timeline Tracks */}
              <div className="mt-4 space-y-2">
                <div className="h-12 rounded-lg bg-gradient-to-r from-indigo-500/30 to-blue-500/30 border border-indigo-500/30 flex items-center px-3">
                  <Film className="w-4 h-4 text-indigo-400 mr-2" />
                  <span className="text-xs text-gray-300">Video Track</span>
                </div>
                <div className="h-8 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/20 flex items-center px-3">
                  <Volume2 className="w-4 h-4 text-green-400 mr-2" />
                  <span className="text-xs text-gray-300">Audio Track</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditVideoTool;
