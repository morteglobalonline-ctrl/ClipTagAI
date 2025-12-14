/**
 * Video Ranking Tool - COMING SOON
 * Video analytics is not yet implemented
 */
import React, { useState } from 'react';
import { BarChart3, TrendingUp, Eye, ThumbsUp, MessageSquare, Share2, Clock, AlertCircle, LineChart, Target } from 'lucide-react';
import { Button } from '../../ui/button';
import { ComingSoonBanner } from '../../shared/ComingSoon';

const VideoRankingTool = () => {
  const [timeRange, setTimeRange] = useState('7d');

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Video Ranking</h1>
            <p className="text-gray-400 text-sm">Analyze and rank your video performance</p>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <ComingSoonBanner message="Video analytics & ranking is coming soon" />

      {/* Stats Overview - Placeholder */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 opacity-60">
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Total Views</span>
          </div>
          <p className="text-2xl font-bold text-white">--</p>
          <p className="text-xs text-gray-500 mt-1">Connect to view</p>
        </div>
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <ThumbsUp className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Total Likes</span>
          </div>
          <p className="text-2xl font-bold text-white">--</p>
          <p className="text-xs text-gray-500 mt-1">Connect to view</p>
        </div>
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Comments</span>
          </div>
          <p className="text-2xl font-bold text-white">--</p>
          <p className="text-xs text-gray-500 mt-1">Connect to view</p>
        </div>
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Share2 className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Shares</span>
          </div>
          <p className="text-2xl font-bold text-white">--</p>
          <p className="text-xs text-gray-500 mt-1">Connect to view</p>
        </div>
      </div>

      {/* Filters - Disabled */}
      <div className="flex items-center justify-between opacity-60">
        <div className="flex gap-2">
          {['24h', '7d', '30d', 'All'].map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              className={timeRange === range ? 'bg-white text-black' : 'border-white/10 text-gray-400'}
              size="sm"
              disabled
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* Empty Rankings Table */}
      <div className="rounded-2xl bg-white/[0.02] border border-white/5 overflow-hidden">
        <div className="p-12 text-center">
          <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-white font-semibold text-lg mb-2">No Videos Connected</p>
          <p className="text-gray-500 text-sm mb-4">Connect your social accounts to see video analytics</p>
          <Button disabled className="opacity-50 cursor-not-allowed">
            Connect Accounts
          </Button>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-start gap-3">
        <Clock className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-medium">How it will work</p>
          <p className="text-gray-400 text-sm">
            Once enabled, you will connect your YouTube, TikTok, and Instagram accounts 
            to see real-time analytics. Track views, engagement, and identify your 
            top-performing content across all platforms.
          </p>
        </div>
      </div>

      {/* Features Preview */}
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-4">Upcoming Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5">
            <LineChart className="w-6 h-6 text-yellow-400 mb-2" />
            <p className="text-white font-medium text-sm">Real-time Analytics</p>
            <p className="text-gray-500 text-xs mt-1">Live view & engagement tracking</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <Target className="w-6 h-6 text-yellow-400 mb-2" />
            <p className="text-white font-medium text-sm">Performance Score</p>
            <p className="text-gray-500 text-xs mt-1">AI-powered video ranking</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <TrendingUp className="w-6 h-6 text-yellow-400 mb-2" />
            <p className="text-white font-medium text-sm">Growth Insights</p>
            <p className="text-gray-500 text-xs mt-1">Trends & recommendations</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoRankingTool;
