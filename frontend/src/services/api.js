/**
 * ClipTagAI API Service
 * ARCHITECTURE RESET v2 - Single Source of Truth
 * 
 * RULES:
 * 1. Every response body is read EXACTLY ONCE
 * 2. Only GET /jobs/{id} is used for job polling (not /status)
 * 3. ONE safe request helper
 * 4. ONE unified job polling utility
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
 * CORE REQUEST HELPER - THE ONLY WAY TO MAKE API CALLS
 * 
 * CRITICAL: Response body is read EXACTLY ONCE using text()
 * JSON is parsed from the text string, NOT using response.json()
 */
const request = async (endpoint, options = {}) => {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const method = options.method || 'GET';
  
  const headers = {};
  
  // Set Content-Type only for non-FormData requests
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  
  // Add auth token if present
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Merge with custom headers
  Object.assign(headers, options.headers || {});
  
  // Build fetch options explicitly - DO NOT spread options to avoid any hidden properties
  const fetchOptions = {
    method,
    headers,
  };
  
  // Only add body for non-GET requests
  if (options.body !== undefined && method !== 'GET') {
    fetchOptions.body = options.body;
  }
  
  // DEBUG: Log request
  console.log(`[API ${method}] ${endpoint} - starting`);
  
  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, fetchOptions);
  } catch (networkError) {
    console.error(`[API ${method}] ${endpoint} - NETWORK ERROR:`, networkError.message);
    const error = new Error(`Network error: ${networkError.message}`);
    error.status = 0;
    throw error;
  }
  
  // DEBUG: Log response status
  console.log(`[API ${method}] ${endpoint} - status: ${response.status}`);
  
  // Handle 401 - clear auth
  if (response.status === 401) {
    clearAuth();
  }
  
  // CRITICAL: Read response body EXACTLY ONCE as text
  let responseText;
  try {
    responseText = await response.text();
  } catch (readError) {
    console.error(`[API ${method}] ${endpoint} - BODY READ ERROR:`, readError.message);
    const error = new Error(`Failed to read response body: ${readError.message}`);
    error.status = response.status;
    throw error;
  }
  
  // DEBUG: Log first 200 chars of response body
  console.log(`[API ${method}] ${endpoint} - body: ${responseText.substring(0, 200)}`);
  
  // Parse JSON from text string
  let data;
  try {
    data = JSON.parse(responseText);
  } catch (parseError) {
    console.error(`[API ${method}] ${endpoint} - JSON PARSE ERROR:`, parseError.message);
    const error = new Error(`Invalid JSON. Raw: ${responseText.substring(0, 300)}`);
    error.status = response.status;
    error.rawResponse = responseText;
    throw error;
  }
  
  // Handle non-OK responses
  if (!response.ok) {
    const errorMsg = data.detail || data.message || `Request failed: ${response.status}`;
    console.error(`[API ${method}] ${endpoint} - API ERROR:`, errorMsg);
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  
  return data;
};

/**
 * Auth API
 */
export const authAPI = {
  register: async (email, password, name) => {
    const data = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    setToken(data.token.access_token);
    setUser(data.user);
    return data;
  },
  
  login: async (email, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token.access_token);
    setUser(data.user);
    return data;
  },
  
  getMe: async () => {
    return request('/auth/me');
  },
  
  getCredits: async () => {
    return request('/auth/credits');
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
    return request('/projects', {
      method: 'POST',
      body: JSON.stringify({ name, type, settings }),
    });
  },
  
  list: async (page = 1, perPage = 20) => {
    return request(`/projects?page=${page}&per_page=${perPage}`);
  },
  
  get: async (projectId) => {
    return request(`/projects/${projectId}`);
  },
  
  update: async (projectId, updates) => {
    return request(`/projects/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },
  
  delete: async (projectId) => {
    return request(`/projects/${projectId}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Videos/Media API
 */
export const videosAPI = {
  upload: async (file, projectId = null) => {
    const formData = new FormData();
    formData.append('file', file);
    if (projectId) {
      formData.append('project_id', projectId);
    }
    
    return request('/videos/upload', {
      method: 'POST',
      body: formData,
    });
  },
  
  fromUrl: async (url, projectId = null) => {
    return request('/videos/from-url', {
      method: 'POST',
      body: JSON.stringify({ url, project_id: projectId }),
    });
  },
  
  list: async (projectId = null) => {
    const params = projectId ? `?project_id=${projectId}` : '';
    return request(`/videos${params}`);
  },
  
  get: async (videoId) => {
    return request(`/videos/${videoId}`);
  },
};

/**
 * Tools API - Submit tool jobs
 */
export const toolsAPI = {
  splitScreen: async ({ layout, topVideoUrl, bottomVideoUrl }) => {
    return request('/tools/split-screen', {
      method: 'POST',
      body: JSON.stringify({
        layout,
        top_video_url: topVideoUrl,
        bottom_video_url: bottomVideoUrl,
      }),
    });
  },
  
  voiceover: async ({ text, language, gender }) => {
    return request('/tools/voiceover', {
      method: 'POST',
      body: JSON.stringify({ text, language, gender }),
    });
  },
  
  autoClip: async ({ videoUrl, numClips, clipDurationMin, clipDurationMax }) => {
    return request('/tools/auto-clip', {
      method: 'POST',
      body: JSON.stringify({
        video_url: videoUrl,
        num_clips: numClips,
        clip_duration_min: clipDurationMin,
        clip_duration_max: clipDurationMax,
      }),
    });
  },
  
  transcription: async ({ videoUrl, language }) => {
    return request('/tools/transcription', {
      method: 'POST',
      body: JSON.stringify({
        video_url: videoUrl,
        language,
      }),
    });
  },
};

/**
 * Jobs API - SINGLE SOURCE OF TRUTH
 * 
 * v1.0 Flow:
 * 1. Poll /jobs/{id}/status for lightweight status checks
 * 2. When completed, fetch /jobs/{id} for full output_data
 */
export const jobsAPI = {
  /**
   * Get job status (lightweight - for polling)
   */
  getStatus: async (jobId) => {
    return request(`/jobs/${jobId}/status`);
  },
  
  /**
   * Get full job details including output_data
   * Call this only when status is 'completed'
   */
  get: async (jobId) => {
    return request(`/jobs/${jobId}`);
  },
  
  list: async (projectId = null) => {
    const params = projectId ? `?project_id=${projectId}` : '';
    return request(`/jobs${params}`);
  },
  
  cancel: async (jobId) => {
    return request(`/jobs/${jobId}/cancel`, {
      method: 'POST',
    });
  },
};

/**
 * Ingest API
 */
export const ingestAPI = {
  youtube: async (url) => {
    return request('/ingest/youtube', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  },
  
  youtubeInfo: async (url) => {
    return request('/ingest/youtube/info', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  },
};

/**
 * UNIFIED JOB POLLING UTILITY
 * 
 * v1.0 Flow:
 * 1. Poll GET /jobs/{id}/status for lightweight status
 * 2. When status === 'completed', fetch GET /jobs/{id} for output_data
 * 3. Call onUpdate with full job data
 * 
 * @param {string} jobId - The job ID to poll
 * @param {function} onUpdate - Callback for status updates: (job) => void
 * @param {object} options - Polling options
 * @returns {function} cleanup function to stop polling
 */
export const pollJob = (jobId, onUpdate, options = {}) => {
  const {
    intervalMs = 1500,
    maxAttempts = 120,
  } = options;
  
  let attempts = 0;
  let stopped = false;
  let timeoutId = null;
  let isPolling = false; // Mutex to prevent concurrent polls
  
  const poll = async () => {
    // Prevent concurrent polling
    if (stopped || isPolling) return;
    isPolling = true;
    
    try {
      // Step 1: Poll /jobs/{id}/status for lightweight status check
      const status = await jobsAPI.getStatus(jobId);
      
      // Check if stopped during request
      if (stopped) {
        isPolling = false;
        return;
      }
      
      // Check if completed - need to fetch full job details
      if (status.status === 'completed') {
        stopped = true;
        
        // Step 2: Fetch full job details with output_data
        const fullJob = await jobsAPI.get(jobId);
        
        onUpdate({
          status: 'completed',
          progress: 100,
          output_data: fullJob.output_data || null,
          error: null,
          completed_at: fullJob.completed_at,
        });
        isPolling = false;
        return;
      }
      
      // Check if failed
      if (status.status === 'failed' || status.status === 'cancelled') {
        stopped = true;
        onUpdate({
          status: status.status,
          progress: status.progress || 0,
          output_data: null,
          error: status.error_message || status.error || 'Job failed',
          completed_at: status.completed_at,
        });
        isPolling = false;
        return;
      }
      
      // Still running - report progress
      onUpdate({
        status: status.status,
        progress: status.progress || 0,
        output_data: null,
        error: null,
      });
      
      // Continue polling
      attempts++;
      isPolling = false;
      
      if (attempts < maxAttempts && !stopped) {
        timeoutId = setTimeout(poll, intervalMs);
      } else if (!stopped) {
        stopped = true;
        onUpdate({
          status: 'failed',
          progress: 0,
          output_data: null,
          error: 'Job polling timed out',
        });
      }
    } catch (err) {
      // On error, report and stop
      isPolling = false;
      if (!stopped) {
        stopped = true;
        onUpdate({
          status: 'failed',
          progress: 0,
          output_data: null,
          error: err.message || 'Failed to fetch job status',
        });
      }
    }
  };
  
  // Start polling immediately
  poll();
  
  // Return cleanup function
  return () => {
    stopped = true;
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  };
};
        error: null,
      });
      
      // Continue polling
      attempts++;
      if (attempts < maxAttempts && !stopped) {
        timeoutId = setTimeout(poll, intervalMs);
      } else if (!stopped) {
        stopped = true;
        onUpdate({
          status: 'failed',
          progress: 0,
          output_data: null,
          error: 'Job polling timed out',
        });
      }
    } catch (err) {
      // On error, report and stop
      stopped = true;
      onUpdate({
        status: 'failed',
        progress: 0,
        output_data: null,
        error: err.message || 'Failed to fetch job status',
      });
    }
  };
  
  // Start polling immediately
  poll();
  
  // Return cleanup function
  return () => {
    stopped = true;
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  };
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
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return !!getToken();
};

/**
 * Tool Status - which tools are active
 */
export const TOOL_STATUS = {
  SPLIT_SCREEN_TOP_BOTTOM: 'active',
  SPLIT_SCREEN_LEFT_RIGHT: 'coming_soon',
  SPLIT_SCREEN_PIP: 'coming_soon',
  VOICEOVER: 'active',
  AUTO_CLIP: 'active',
  TRANSCRIPTION: 'active',
  TEXT_STORY: 'coming_soon',
  FACELESS: 'coming_soon',
  AI_IMAGES: 'coming_soon',
  VIDEO_RANKING: 'coming_soon',
  EDIT_VIDEO: 'coming_soon',
  WORKFLOWS: 'coming_soon',
};

// Default export for convenience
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
  pollJob,
  TOOL_STATUS,
};
