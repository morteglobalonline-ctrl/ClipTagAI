import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Sparkles, Home, Scissors, SplitSquareVertical, FileText, Video, 
  Mic, Captions, Image, BarChart3, Film, Settings, HelpCircle, LogOut,
  ChevronRight
} from 'lucide-react';
import { userStats } from '../../data/mock';

const menuItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: Scissors, label: 'Generate Clips with AI', path: '/dashboard/auto-clip' },
  { icon: SplitSquareVertical, label: 'Split Screen', path: '/dashboard/split-screen' },
  { icon: FileText, label: 'Create Text Story', path: '/dashboard/text-story' },
  { icon: Video, label: 'Create Story Videos', path: '/dashboard/faceless' },
  { icon: Mic, label: 'AI Voiceover', path: '/dashboard/voiceover' },
  { icon: Captions, label: 'Video Transcription', path: '/dashboard/transcription' },
  { icon: Image, label: 'Create Images with AI', path: '/dashboard/ai-images' },
  { icon: BarChart3, label: 'Video Ranking', path: '/dashboard/video-ranking' },
  { icon: Film, label: 'Edit a Video', path: '/dashboard/edit-video' },
];

const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[#0f0f12] border-r border-white/5 flex flex-col z-50">
      {/* Logo */}
      <div className="p-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white">ClipTek AI</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all group ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${
                    isActive ? 'text-purple-400' : 'text-gray-500 group-hover:text-gray-300'
                  }`} />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="w-4 h-4 text-gray-500" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Usage Stats */}
      <div className="p-4 mx-3 mb-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-white">Pro Plan</span>
          <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300">Active</span>
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-400">Videos</span>
              <span className="text-gray-300">{userStats.videosRemaining}/150</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: '68%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Menu */}
      <div className="p-3 border-t border-white/5">
        <Link
          to="#"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all"
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </Link>
        <Link
          to="#"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all"
        >
          <HelpCircle className="w-5 h-5" />
          <span>Help & Support</span>
        </Link>
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
