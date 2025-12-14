/**
 * Auto Clip Tool - DISABLED FOR STABILIZATION
 */
import React from 'react';
import { Scissors, AlertTriangle } from 'lucide-react';

const AutoClipTool = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-500/20 rounded-lg">
          <Scissors className="w-6 h-6 text-green-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Auto Clip</h2>
          <p className="text-gray-400 text-sm">Extract clips from videos</p>
        </div>
      </div>

      {/* Stabilization Notice */}
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-yellow-400" />
          <span className="text-yellow-400 font-medium">Temporarily Unavailable</span>
        </div>
        <p className="text-gray-300">
          We're stabilizing the core system to ensure reliable performance.
          Auto Clip will be back online shortly.
        </p>
        <p className="text-gray-500 text-sm">
          In the meantime, please use Split Screen or Voiceover tools.
        </p>
      </div>

      {/* Disabled form preview */}
      <div className="opacity-50 pointer-events-none">
        <div className="space-y-4">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <label className="block text-sm font-medium text-gray-500 mb-2">
              Video Source
            </label>
            <div className="h-10 bg-gray-900/50 rounded border border-gray-700" />
          </div>
          
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <label className="block text-sm font-medium text-gray-500 mb-2">
              Number of Clips
            </label>
            <div className="h-10 bg-gray-900/50 rounded border border-gray-700" />
          </div>
          
          <button
            disabled
            className="w-full py-3 bg-gray-700 text-gray-500 rounded-lg cursor-not-allowed"
          >
            <Scissors className="w-4 h-4 inline mr-2" />
            Generate Clips (Disabled)
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoClipTool;
