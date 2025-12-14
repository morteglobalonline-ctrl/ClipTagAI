import React from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Search, User } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

const routeTitles = {
  '/dashboard': 'Dashboard',
  '/dashboard/auto-clip': 'Generate Clips with AI',
  '/dashboard/split-screen': 'Split Screen',
  '/dashboard/text-story': 'Create Text Story',
  '/dashboard/faceless': 'Create Story Videos',
  '/dashboard/voiceover': 'AI Voiceover',
  '/dashboard/transcription': 'Video Transcription',
  '/dashboard/ai-images': 'Create Images with AI',
  '/dashboard/video-ranking': 'Video Ranking',
  '/dashboard/edit-video': 'Edit a Video',
};

const DashboardHeader = () => {
  const location = useLocation();
  const title = routeTitles[location.pathname] || 'Dashboard';
  return (
    <header className="h-16 border-b border-white/5 bg-[#0a0a0b]/80 backdrop-blur-xl flex items-center justify-between px-6">
      <h1 className="text-xl font-semibold text-white">{title}</h1>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            type="text"
            placeholder="Search..."
            className="w-64 pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500"
          />
        </div>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative text-gray-400 hover:text-white">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full" />
        </Button>

        {/* User Avatar */}
        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
        </Button>
      </div>
    </header>
  );
};

export default DashboardHeader;
