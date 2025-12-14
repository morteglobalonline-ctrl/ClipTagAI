/**
 * AI Images Tool - COMING SOON
 * AI image generation is not yet implemented
 */
import React, { useState } from 'react';
import { Image as ImageIcon, Wand2, Clock, AlertCircle, Sparkles, Palette, Grid3X3 } from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { ComingSoonBanner } from '../../shared/ComingSoon';

const styles = [
  { id: 'photorealistic', name: 'Photorealistic' },
  { id: 'cartoon', name: 'Cartoon' },
  { id: 'anime', name: 'Anime' },
  { id: 'cinematic', name: 'Cinematic' },
  { id: 'digital-art', name: 'Digital Art' },
  { id: '3d-render', name: '3D Render' },
];

const AIImagesTool = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('photorealistic');

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Create Images with AI</h1>
            <p className="text-gray-400 text-sm">Generate stunning AI images</p>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <ComingSoonBanner message="AI Image generation is coming soon" />

      {/* Prompt Input */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Describe Your Image</h2>
        <Textarea
          placeholder="A futuristic city at sunset with flying cars and neon lights..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
          disabled
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-gray-500">{prompt.length} characters</span>
          <Button variant="ghost" className="text-pink-400 text-sm" disabled>
            <Wand2 className="w-4 h-4 mr-1" />
            Enhance Prompt
          </Button>
        </div>
      </div>

      {/* Style Selection */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 opacity-60">
        <h2 className="text-lg font-semibold text-white mb-4">Image Style</h2>
        <div className="flex flex-wrap gap-2">
          {styles.map((style) => (
            <button
              key={style.id}
              disabled
              className={`px-4 py-2 rounded-full text-sm transition-all cursor-not-allowed ${
                selectedStyle === style.id
                  ? 'bg-pink-500 text-white'
                  : 'bg-white/5 text-gray-400'
              }`}
            >
              {style.name}
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button - Disabled */}
      <div className="flex flex-col items-center gap-4">
        <Button
          disabled
          className="bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 opacity-50 cursor-not-allowed"
        >
          <Sparkles className="w-5 h-5" />
          Generate Images
        </Button>
        <div className="flex items-center gap-2 text-yellow-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>AI image generation is coming soon</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-start gap-3">
        <Clock className="w-5 h-5 text-pink-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium">How it will work</p>
          <p className="text-gray-400 text-sm">
            Once enabled, you will describe your desired image and our AI will generate 
            stunning visuals in seconds. Choose from multiple styles and generate 
            variations to find the perfect image for your videos.
          </p>
        </div>
      </div>

      {/* Features Preview */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Upcoming Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5">
            <Palette className="w-6 h-6 text-pink-400 mb-2" />
            <p className="text-white font-medium text-sm">Multiple Styles</p>
            <p className="text-gray-500 text-xs mt-1">Realistic, cartoon, anime & more</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Grid3X3 className="w-6 h-6 text-pink-400 mb-2" />
            <p className="text-white font-medium text-sm">Batch Generation</p>
            <p className="text-gray-500 text-xs mt-1">Generate 4 images at once</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Wand2 className="w-6 h-6 text-pink-400 mb-2" />
            <p className="text-white font-medium text-sm">Prompt Enhancement</p>
            <p className="text-gray-500 text-xs mt-1">AI-improved descriptions</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIImagesTool;
