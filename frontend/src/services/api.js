/**
 * ClipTagAI API Service
 * Centralized API client for all backend communications
 */

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || '';
const API_URL = `${API_BASE_URL}/api`;

// Storage keys
const TOKEN_KEY = 'cliptagai_token';
const USER_KEY = 'cliptagai_user';

/**
 * Get stored auth token
 */
export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Set auth token
 */
export const setToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

/**
 * Clear auth data
 */
export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

/**
 * Get stored user
 */
export const getUser = () => {
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
};

/**
 * Set user data
 */
export const setUser = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

/**
 * Make API request with auth
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  // Handle 401 - clear auth
  if (response.status === 401) {
    clearAuth();
  }
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.detail || data.message || 'API request failed');
  }
  
  return data;
};

/**
 * Auth API
 */
export const authAPI = {
  register: async (email, password, name) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    setToken(data.token.access_token);
    setUser(data.user);
    return data;
  },
  
  login: async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token.access_token);
    setUser(data.user);
    return data;
  },
  
  getMe: async () => {
    return apiRequest('/auth/me');
  },
  
  getCredits: async () => {
    return apiRequest('/auth/credits');
  },
  
  logout: () => {
    clearAuth();
  },
};

/**
 * Projects API
 */
export const projectsAPI = {
  create: async (name, type, settings = {}) => {
    return apiRequest('/projects', {
      method: 'POST',
      body: JSON.stringify({ name, type, settings }),
    });
  },
  
  list: async (page = 1, perPage = 20) => {
    return apiRequest(`/projects?page=${page}&per_page=${perPage}`);
  },
  
  get: async (projectId) => {
    return apiRequest(`/projects/${projectId}`);
  },
  
  update: async (projectId, updates) => {
    return apiRequest(`/projects/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },
  
  delete: async (projectId) => {
    return apiRequest(`/projects/${projectId}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Videos/Media API
 */
export const videosAPI = {
  upload: async (file, projectId = null) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);
    if (projectId) {
      formData.append('project_id', projectId);
    }
    
    const response = await fetch(`${API_URL}/videos/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'Upload failed');
    }
    return data;
  },
  
  fromUrl: async (url, projectId = null) => {
    return apiRequest('/videos/from-url', {
      method: 'POST',
      body: JSON.stringify({ url, project_id: projectId }),
    });
  },
  
  list: async (projectId = null) => {
    const params = projectId ? `?project_id=${projectId}` : '';
    return apiRequest(`/videos${params}`);
  },
  
  get: async (videoId) => {
    return apiRequest(`/videos/${videoId}`);
  },
};

/**
 * Tools API
 */
export const toolsAPI = {
  // Split Screen - REAL IMPLEMENTATION
  splitScreen: async ({ layout, topVideoUrl, bottomVideoUrl }) => {
    return apiRequest('/tools/split-screen', {
      method: 'POST',
      body: JSON.stringify({
        layout,
        top_video_url: topVideoUrl,
        bottom_video_url: bottomVideoUrl,
      }),
    });
  },
  
  // Auto Clip - MOCKED (coming soon)
  autoClip: async ({ videoUrl, targetDuration, numClips }) => {
    return apiRequest('/tools/auto-clip', {
      method: 'POST',
      body: JSON.stringify({
        video_url: videoUrl,
        target_duration: targetDuration,
        num_clips: numClips,
      }),
    });
  },
  
  // Text Story - MOCKED
  textStory: async ({ script, voiceId, backgroundVideo, musicTrack }) => {
    return apiRequest('/tools/text-story', {
      method: 'POST',
      body: JSON.stringify({
        script,
        voice_id: voiceId,
        background_video: backgroundVideo,
        music_track: musicTrack,
      }),
    });
  },
  
  // Faceless Video - MOCKED
  faceless: async ({ script, style, voiceId }) => {
    return apiRequest('/tools/faceless', {
      method: 'POST',
      body: JSON.stringify({
        script,
        style,
        voice_id: voiceId,
      }),
    });
  },
  
  // Voiceover - MOCKED
  voiceover: async ({ text, voiceId, speed }) => {
    return apiRequest('/tools/voiceover', {
      method: 'POST',
      body: JSON.stringify({
        text,
        voice_id: voiceId,
        speed,
      }),
    });
  },
  
  // Transcription - MOCKED
  transcription: async ({ videoUrl, language }) => {
    return apiRequest('/tools/transcription', {
      method: 'POST',
      body: JSON.stringify({
        video_url: videoUrl,
        language,
        include_timestamps: true,
      }),
    });
  },
  
  // AI Images - MOCKED
  aiImages: async ({ prompt, style, numImages }) => {
    return apiRequest('/tools/ai-images', {
      method: 'POST',
      body: JSON.stringify({
        prompt,
        style,
        num_images: numImages,
      }),
    });
  },
  
  // Export - MOCKED
  export: async ({ projectId, format, quality, platform }) => {
    return apiRequest('/tools/export', {
      method: 'POST',
      body: JSON.stringify({
        project_id: projectId,
        format,
        quality,
        platform,
      }),
    });
  },
};

/**
 * Jobs API
 */
export const jobsAPI = {
  list: async (projectId = null) => {
    const params = projectId ? `?project_id=${projectId}` : '';
    return apiRequest(`/jobs${params}`);
  },
  
  get: async (jobId) => {
    return apiRequest(`/jobs/${jobId}`);
  },
  
  getStatus: async (jobId) => {
    return apiRequest(`/jobs/${jobId}/status`);
  },
  
  cancel: async (jobId) => {
    return apiRequest(`/jobs/${jobId}/cancel`, {
      method: 'POST',
    });
  },
  
  // Poll job until complete or failed
  pollUntilComplete: async (jobId, onProgress, intervalMs = 2000, maxAttempts = 120) => {
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      const status = await jobsAPI.getStatus(jobId);
      
      if (onProgress) {
        onProgress(status);
      }
      
      if (status.status === 'completed') {
        // Get full job details with output
        return jobsAPI.get(jobId);
      }
      
      if (status.status === 'failed') {
        throw new Error(status.error_message || 'Job failed');
      }
      
      if (status.status === 'cancelled') {
        throw new Error('Job was cancelled');
      }
      
      await new Promise(resolve => setTimeout(resolve, intervalMs));
      attempts++;
    }
    
    throw new Error('Job timed out');
  },
};

/**
 * Get full URL for output files
 */
export const getOutputUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path}`;
};

/**
 * Check if URL is a YouTube URL
 */
export const isYouTubeUrl = (url) => {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
};

/**
 * Ingest API - for ingesting media from various sources
 */
export const ingestAPI = {
  // Download YouTube video
  youtube: async (url) => {
    return apiRequest('/ingest/youtube', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  },
  
  // Get YouTube video info without downloading
  youtubeInfo: async (url) => {
    return apiRequest('/ingest/youtube/info', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  },
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return !!getToken();
};

/**
 * Tool Status - which tools have real implementations
 */
export const TOOL_STATUS = {
  SPLIT_SCREEN_TOP_BOTTOM: 'real',
  SPLIT_SCREEN_LEFT_RIGHT: 'coming_soon',
  SPLIT_SCREEN_PIP: 'coming_soon',
  AUTO_CLIP: 'real',
  TRANSCRIPTION: 'real',
  VOICEOVER: 'real',
  TEXT_STORY: 'coming_soon',
  FACELESS: 'coming_soon',
  AI_IMAGES: 'coming_soon',
  VIDEO_RANKING: 'coming_soon',
  EDIT_VIDEO: 'coming_soon',
  WORKFLOWS: 'coming_soon',
};

export default {
  auth: authAPI,
  projects: projectsAPI,
  videos: videosAPI,
  tools: toolsAPI,
  jobs: jobsAPI,
  ingest: ingestAPI,
  getOutputUrl,
  isYouTubeUrl,
  isAuthenticated,
  TOOL_STATUS,
  // Convenience methods for direct API calls (axios-like interface)
  post: async (endpoint, data, options = {}) => {
    const token = getToken();
    const isMultipart = data instanceof FormData;
    
    // Build headers - merge with any passed options.headers
    const headers = {
      ...(options.headers || {}),
    };
    
    // Only set Content-Type for non-multipart (let browser set it for FormData)
    if (!isMultipart) {
      headers['Content-Type'] = 'application/json';
    }
    
    // Always set Authorization if we have a token
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    console.log(`[API POST] ${endpoint}`, { hasToken: !!token, isMultipart });
    
    let response;
    try {
      response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: isMultipart ? data : JSON.stringify(data),
      });
    } catch (fetchError) {
      console.error(`[API POST] Network error for ${endpoint}:`, fetchError);
      const error = new Error(`Network error: ${fetchError.message}`);
      error.response = { data: null, status: 0 };
      throw error;
    }
    
    console.log(`[API POST] ${endpoint} response status:`, response.status);
    
    if (response.status === 401) {
      clearAuth();
    }
    
    // Read response body as text first to handle non-JSON responses
    const responseText = await response.text();
    console.log(`[API POST] ${endpoint} response body:`, responseText.substring(0, 200));
    
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error(`[API POST] JSON parse error for ${endpoint}:`, parseError, 'Raw:', responseText.substring(0, 500));
      const error = new Error(`Expected JSON but got: ${responseText.substring(0, 100)}...`);
      error.response = { data: responseText, status: response.status };
      throw error;
    }
    
    if (!response.ok) {
      const errorMsg = result.detail || result.message || `API error: ${response.status}`;
      console.error(`[API POST] ${endpoint} error:`, errorMsg);
      const error = new Error(errorMsg);
      error.response = { data: result, status: response.status };
      throw error;
    }
    
    return { data: result };
  },
  get: async (endpoint, options = {}) => {
    const token = getToken();
    
    // Build headers - merge with any passed options.headers
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    
    // Always set Authorization if we have a token
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    console.log(`[API GET] ${endpoint}`, { hasToken: !!token });
    
    let response;
    try {
      response = await fetch(`${API_URL}${endpoint}`, {
        method: 'GET',
        headers,
      });
    } catch (fetchError) {
      console.error(`[API GET] Network error for ${endpoint}:`, fetchError);
      const error = new Error(`Network error: ${fetchError.message}`);
      error.response = { data: null, status: 0 };
      throw error;
    }
    
    console.log(`[API GET] ${endpoint} response status:`, response.status);
    
    if (response.status === 401) {
      clearAuth();
    }
    
    // Read response body as text first to handle non-JSON responses
    const responseText = await response.text();
    
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error(`[API GET] JSON parse error for ${endpoint}:`, parseError, 'Raw:', responseText.substring(0, 500));
      const error = new Error(`Expected JSON but got: ${responseText.substring(0, 100)}...`);
      error.response = { data: responseText, status: response.status };
      throw error;
    }
    
    if (!response.ok) {
      const errorMsg = result.detail || result.message || `API error: ${response.status}`;
      console.error(`[API GET] ${endpoint} error:`, errorMsg);
      const error = new Error(errorMsg);
      error.response = { data: result, status: response.status };
      throw error;
    }
    
    return { data: result };
  },
};
