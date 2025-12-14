import React, { useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Eye, ThumbsUp, MessageSquare, Share2, Clock, Filter } from 'lucide-react';
import { Button } from '../../ui/button';

const videoRankings = [
  {
    id: 1,
    title: 'Morning Motivation Tips',
    thumbnail: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=120&h=160&fit=crop',
    platform: 'TikTok',
    views: '125.4K',
    likes: '8.2K',
    comments: '342',
    shares: '1.2K',
    trend: 'up',
    score: 94
  },
  {
    id: 2,
    title: 'Tech Review Split Screen',
    thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=120&h=160&fit=crop',
    platform: 'YouTube',
    views: '89.2K',
    likes: '5.1K',
    comments: '156',
    shares: '890',
    trend: 'up',
    score: 87
  },
  {
    id: 3,
    title: 'Horror Story Time',
    thumbnail: 'https://images.unsplash.com/photo-1509248961895-40d6d2b57cc2?w=120&h=160&fit=crop',
    platform: 'Instagram',
    views: '45.6K',
    likes: '3.4K',
    comments: '89',
    shares: '234',
    trend: 'down',
    score: 72
  },
  {
    id: 4,
    title: 'Cooking ASMR',
    thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=120&h=160&fit=crop',
    platform: 'TikTok',
    views: '67.8K',
    likes: '4.5K',
    comments: '201',
    shares: '567',
    trend: 'up',
    score: 81
  },
];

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

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Total Views</span>
          </div>
          <p className="text-2xl font-bold text-white">328.0K</p>
          <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> +12.5%
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <ThumbsUp className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Total Likes</span>
          </div>
          <p className="text-2xl font-bold text-white">21.2K</p>
          <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> +8.3%
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Comments</span>
          </div>
          <p className="text-2xl font-bold text-white">788</p>
          <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> +5.2%
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Share2 className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Shares</span>
          </div>
          <p className="text-2xl font-bold text-white">2.9K</p>
          <p className="text-xs text-red-400 flex items-center gap-1 mt-1">
            <TrendingDown className="w-3 h-3" /> -2.1%
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {['24h', '7d', '30d', 'All'].map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              onClick={() => setTimeRange(range)}
              className={timeRange === range ? 'bg-white text-black' : 'border-white/10 text-gray-400'}
              size="sm"
            >
              {range}
            </Button>
          ))}
        </div>
        <Button variant="outline" className="border-white/10 text-gray-400">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Rankings Table */}
      <div className="rounded-2xl bg-white/[0.02] border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left text-xs text-gray-500 font-medium p-4">Rank</th>
                <th className="text-left text-xs text-gray-500 font-medium p-4">Video</th>
                <th className="text-left text-xs text-gray-500 font-medium p-4">Platform</th>
                <th className="text-left text-xs text-gray-500 font-medium p-4">Views</th>
                <th className="text-left text-xs text-gray-500 font-medium p-4">Likes</th>
                <th className="text-left text-xs text-gray-500 font-medium p-4">Comments</th>
                <th className="text-left text-xs text-gray-500 font-medium p-4">Shares</th>
                <th className="text-left text-xs text-gray-500 font-medium p-4">Score</th>
              </tr>
            </thead>
            <tbody>
              {videoRankings.map((video, index) => (
                <tr key={video.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="p-4">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                      index === 1 ? 'bg-gray-400/20 text-gray-300' :
                      index === 2 ? 'bg-orange-500/20 text-orange-400' :
                      'bg-white/5 text-gray-500'
                    }`}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-12 h-16 rounded-lg object-cover"
                      />
                      <span className="text-white font-medium">{video.title}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      video.platform === 'TikTok' ? 'bg-pink-500/20 text-pink-400' :
                      video.platform === 'YouTube' ? 'bg-red-500/20 text-red-400' :
                      'bg-purple-500/20 text-purple-400'
                    }`}>
                      {video.platform}
                    </span>
                  </td>
                  <td className="p-4 text-gray-300">{video.views}</td>
                  <td className="p-4 text-gray-300">{video.likes}</td>
                  <td className="p-4 text-gray-300">{video.comments}</td>
                  <td className="p-4 text-gray-300">{video.shares}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${
                        video.score >= 90 ? 'text-green-400' :
                        video.score >= 80 ? 'text-yellow-400' :
                        'text-orange-400'
                      }`}>
                        {video.score}
                      </span>
                      {video.trend === 'up' ? (
                        <TrendingUp className="w-4 h-4 text-green-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VideoRankingTool;
