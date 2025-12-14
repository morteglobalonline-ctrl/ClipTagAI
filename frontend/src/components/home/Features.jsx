import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';
import { ChevronRight, Scissors, SplitSquareVertical, Video, Mic, Captions, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: Scissors,
    title: 'Auto Clipping',
    description: 'Turn long videos into viral shorts automatically. AI detects the best moments and creates engaging clips.',
    color: 'from-purple-500 to-pink-500'
  },
  {
    icon: SplitSquareVertical,
    title: 'Split Screen',
    description: 'Create eye-catching split-screen videos that keep viewers engaged throughout.',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: Video,
    title: 'Faceless Videos',
    description: 'Create high-performing content without ever appearing on camera using AI voiceovers and visuals.',
    color: 'from-orange-500 to-red-500'
  },
  {
    icon: Mic,
    title: 'AI Voiceover',
    description: 'Generate natural, human-like voiceovers instantly with multiple voice options and accents.',
    color: 'from-violet-500 to-purple-500'
  },
  {
    icon: Captions,
    title: 'Video Transcription',
    description: 'Automatically transcribe your videos with high accuracy for captions and subtitles.',
    color: 'from-teal-500 to-green-500'
  },
  {
    icon: BarChart3,
    title: 'Video Ranking',
    description: 'Analyze and optimize your content for better performance across all platforms.',
    color: 'from-yellow-500 to-orange-500'
  }
];

const Features = () => {
  return (
    <section id="features" className="py-24 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-[#0a0a0b]" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Where the Internet's Most{' '}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Viral Clips
            </span>
            {' '}Are Born
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            See how creators are using ClipTek AI to turn simple scripts into high-performing Shorts, Reels, and TikToks — no editing experience needed.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group relative p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all duration-300 hover:-translate-y-1"
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>

                {/* Hover gradient */}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link to="/dashboard">
            <Button className="bg-white text-black hover:bg-gray-100 font-medium px-8 py-6 text-lg rounded-xl flex items-center gap-2 mx-auto transition-all hover:scale-105">
              Start Creating
              <ChevronRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Features;
