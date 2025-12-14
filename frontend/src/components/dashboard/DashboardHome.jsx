import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Scissors, SplitSquareVertical, FileText, Video, Mic, Captions, 
  Image, BarChart3, Film, ChevronRight, Plus, Play, Clock 
} from 'lucide-react';
import { Button } from '../ui/button';
import { dashboardTools, recentProjects, userStats } from '../../data/mock';

const iconMap = {
  Scissors, SplitSquareVertical, FileText, Video, Mic, Captions, Image, BarChart3, Film
};

const ToolCard = ({ tool }) => {
  const Icon = iconMap[tool.icon] || Scissors;
  
  return (
    <Link to={tool.route}>
      <div className="group p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all duration-300 hover:-translate-y-1 cursor-pointer">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-white font-medium mb-1">{tool.name}</h3>
        <p className="text-gray-500 text-sm">{tool.description}</p>
      </div>
    </Link>
  );
};

const ProjectCard = ({ project }) => (
  <div className="group relative overflow-hidden rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all cursor-pointer">
    <div className="aspect-[9/16] relative">
      <img
        src={project.thumbnail}
        alt={project.title}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      
      {/* Play Button */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
          <Play className="w-5 h-5 text-white ml-0.5" />
        </div>
      </div>

      {/* Status Badge */}
      {project.status === 'processing' && (
        <div className="absolute top-3 right-3">
          <span className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-300 text-xs font-medium">
            Processing
          </span>
        </div>
      )}

      {/* Duration */}
      <div className="absolute bottom-3 left-3 right-3">
        <h4 className="text-white font-medium text-sm truncate">{project.title}</h4>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-gray-400 text-xs">{project.type}</span>
          <span className="text-gray-600">•</span>
          <span className="text-gray-400 text-xs flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {project.duration}
          </span>
        </div>
      </div>
    </div>
  </div>
);

const DashboardHome = () => {
  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20">
          <p className="text-gray-400 text-sm mb-1">Videos Created</p>
          <p className="text-3xl font-bold text-white">{userStats.videosCreated}</p>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-pink-500/10 to-pink-500/5 border border-pink-500/20">
          <p className="text-gray-400 text-sm mb-1">Total Views</p>
          <p className="text-3xl font-bold text-white">{userStats.totalViews}</p>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20">
          <p className="text-gray-400 text-sm mb-1">Export Minutes</p>
          <p className="text-3xl font-bold text-white">{userStats.exportMinutes}<span className="text-lg text-gray-500"> left</span></p>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20">
          <p className="text-gray-400 text-sm mb-1">AI Images</p>
          <p className="text-3xl font-bold text-white">{userStats.aiImages}<span className="text-lg text-gray-500"> used</span></p>
        </div>
      </div>

      {/* Quick Create */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Create Something New</h2>
          <Button variant="ghost" className="text-gray-400 hover:text-white text-sm">
            View All Tools
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboardTools.slice(0, 6).map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </div>

      {/* Recent Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Recent Projects</h2>
          <Button variant="ghost" className="text-gray-400 hover:text-white text-sm">
            View All
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {/* Create New Card */}
          <div className="aspect-[9/16] rounded-xl border-2 border-dashed border-white/10 hover:border-purple-500/50 flex items-center justify-center cursor-pointer transition-all group">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-white/5 group-hover:bg-purple-500/20 flex items-center justify-center mx-auto mb-3 transition-colors">
                <Plus className="w-6 h-6 text-gray-500 group-hover:text-purple-400" />
              </div>
              <p className="text-gray-500 group-hover:text-gray-300 text-sm">Create New</p>
            </div>
          </div>
          {recentProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>

      {/* Continue Creating */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-purple-500/10 border border-purple-500/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">Continue Creating</h3>
            <p className="text-gray-400 text-sm">You have 3 projects in progress. Pick up where you left off!</p>
          </div>
          <Button className="bg-white text-black hover:bg-gray-100 font-medium px-6 flex items-center gap-2">
            Continue
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
