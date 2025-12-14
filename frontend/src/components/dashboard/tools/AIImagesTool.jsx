import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles, Download, Grid3X3, Wand2 } from 'lucide-react';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';

const AIImagesTool = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState([]);
  const [selectedStyle, setSelectedStyle] = useState('photorealistic');

  const styles = [
    { id: 'photorealistic', name: 'Photorealistic' },
    { id: 'cartoon', name: 'Cartoon' },
    { id: 'anime', name: 'Anime' },
    { id: 'cinematic', name: 'Cinematic' },
    { id: 'digital-art', name: 'Digital Art' },
    { id: '3d-render', name: '3D Render' },
  ];

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedImages([
        'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1686191128892-3b37add62d79?w=400&h=400&fit=crop',
      ]);
    }, 3000);
  };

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

      {/* Prompt Input */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Describe Your Image</h2>
        <Textarea
          placeholder="A futuristic city at sunset with flying cars and neon lights..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-gray-500">{prompt.length} characters</span>
          <Button variant="ghost" className="text-pink-400 text-sm hover:text-pink-300">
            <Wand2 className="w-4 h-4 mr-1" />
            Enhance Prompt
          </Button>
        </div>
      </div>

      {/* Style Selection */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Image Style</h2>
        <div className="flex flex-wrap gap-2">
          {styles.map((style) => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style.id)}
              className={`px-4 py-2 rounded-full text-sm transition-all ${
                selectedStyle === style.id
                  ? 'bg-pink-500 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {style.name}
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      {generatedImages.length === 0 && (
        <div className="flex justify-center">
          <Button
            onClick={handleGenerate}
            disabled={!prompt || isGenerating}
            className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold px-12 py-6 text-lg rounded-xl flex items-center gap-2 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Images
              </>
            )}
          </Button>
        </div>
      )}

      {/* Generated Images */}
      {generatedImages.length > 0 && (
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Generated Images</h2>
            <Button
              onClick={handleGenerate}
              variant="outline"
              className="border-white/10 text-gray-400"
            >
              <Grid3X3 className="w-4 h-4 mr-2" />
              Generate More
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {generatedImages.map((img, index) => (
              <div key={index} className="group relative rounded-xl overflow-hidden">
                <img
                  src={img}
                  alt={`Generated ${index + 1}`}
                  className="w-full aspect-square object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button className="bg-white text-black hover:bg-gray-100">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIImagesTool;
