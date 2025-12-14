/**
 * Edit Video Tool - COMING SOON
 * Video editing is not yet implemented
 */
import React from 'react';
import { Film, Upload, Scissors, Type, Music, Volume2, Clock, AlertCircle, Wand2, Layers } from 'lucide-react';
import { Button } from '../../ui/button';
import { ComingSoonBanner } from '../../shared/ComingSoon';

const EditVideoTool = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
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

      {/* Coming Soon Banner */}
      <ComingSoonBanner message="Video editor is coming soon" />

      {/* Upload Section - Disabled */}
      <div className="border-2 border-dashed border-white/10 rounded-2xl p-16 text-center opacity-60">
        <Upload className="w-16 h-16 text-gray-500 mx-auto mb-4" />
        <p className="text-white font-semibold text-lg mb-2">Drop your video here to edit</p>
        <p className="text-gray-500 text-sm">or click to browse (MP4, MOV, WebM)</p>
      </div>

      {/* Editor Preview - Disabled */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Editor Tools Preview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Scissors, label: 'Cut & Trim', desc: 'Split and trim clips' },
            { icon: Type, label: 'Text', desc: 'Add titles & captions' },
            { icon: Music, label: 'Music', desc: 'Add background audio' },
            { icon: Volume2, label: 'Audio', desc: 'Adjust audio levels' },
          ].map((tool) => (
            <div
              key={tool.label}
              className="p-4 rounded-xl bg-white/5 text-center"
            >
              <tool.icon className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
              <p className="text-white font-medium text-sm">{tool.label}</p>
              <p className="text-gray-500 text-xs mt-1">{tool.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Start Editing Button - Disabled */}
      <div className="flex flex-col items-center gap-4">
        <Button
          disabled
          className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 opacity-50 cursor-not-allowed"
        >
          <Film className="w-5 h-5" />
          Start Editing
        </Button>
        <div className="flex items-center gap-2 text-yellow-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>Video editor is coming soon</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-start gap-3">
        <Clock className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium">How it will work</p>
          <p className="text-gray-400 text-sm">
            Once enabled, you will have access to a full-featured video editor right 
            in your browser. Cut, trim, add text overlays, background music, and 
            export in multiple formats and qualities.
          </p>
        </div>
      </div>

      {/* Features Preview */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Upcoming Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5">
            <Layers className="w-6 h-6 text-indigo-400 mb-2" />
            <p className="text-white font-medium text-sm">Timeline Editor</p>
            <p className="text-gray-500 text-xs mt-1">Multi-track editing</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Wand2 className="w-6 h-6 text-indigo-400 mb-2" />
            <p className="text-white font-medium text-sm">AI Enhancements</p>
            <p className="text-gray-500 text-xs mt-1">Auto color & audio fixes</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Film className="w-6 h-6 text-indigo-400 mb-2" />
            <p className="text-white font-medium text-sm">Export Options</p>
            <p className="text-gray-500 text-xs mt-1">4K, 1080p, platform presets</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditVideoTool;
