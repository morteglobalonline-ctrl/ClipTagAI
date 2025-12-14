import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import { AuthProvider } from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import DashboardLayout from './pages/DashboardLayout';
import DashboardHome from './components/dashboard/DashboardHome';
import AutoClipTool from './components/dashboard/tools/AutoClipTool';
import SplitScreenTool from './components/dashboard/tools/SplitScreenTool';
import TextStoryTool from './components/dashboard/tools/TextStoryTool';
import FacelessTool from './components/dashboard/tools/FacelessTool';
import VoiceoverTool from './components/dashboard/tools/VoiceoverTool';
import TranscriptionTool from './components/dashboard/tools/TranscriptionTool';
import AIImagesTool from './components/dashboard/tools/AIImagesTool';
import VideoRankingTool from './components/dashboard/tools/VideoRankingTool';
import EditVideoTool from './components/dashboard/tools/EditVideoTool';

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardHome />} />
              <Route path="auto-clip" element={<AutoClipTool />} />
              <Route path="split-screen" element={<SplitScreenTool />} />
              <Route path="text-story" element={<TextStoryTool />} />
              <Route path="faceless" element={<FacelessTool />} />
              <Route path="voiceover" element={<VoiceoverTool />} />
              <Route path="transcription" element={<TranscriptionTool />} />
              <Route path="ai-images" element={<AIImagesTool />} />
              <Route path="video-ranking" element={<VideoRankingTool />} />
              <Route path="edit-video" element={<EditVideoTool />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;
