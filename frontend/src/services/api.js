/**
 * ClipTagAI API Service
 * HARD RESET v3.0 - BULLETPROOF RESPONSE HANDLING
 * 
 * IRON RULES:
 * 1. fetch() is called EXACTLY ONCE per request
 * 2. response.text() is called EXACTLY ONCE per response  
 * 3. response.json() is NEVER called ANYWHERE
 * 4. All JSON parsing goes through JSON.parse(textString)
 * 5. Error handling uses the SAME text string, never re-reads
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
 * ============================================================
 * CORE REQUEST HELPER - THE ONLY WAY TO MAKE API CALLS
 * ============================================================
 * 
 * THIS FUNCTION GUARANTEES:
 * - fetch() called once
 * - response body read once via text()
 * - JSON parsed from string, not from response
 * - Errors use the same string, no re-read
 */
const request = async (endpoint, options = {}) => {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const method = options.method || 'GET';
  
  // Build headers - simple object, no spreading of unknown properties
  const headers = {};
  
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Merge custom headers if provided
  if (options.headers) {
    Object.assign(headers, options.headers);
  }
  
  // Build fetch options explicitly
  const fetchOptions = {
    method,
    headers,
  };
  
  // Add body for non-GET requests
  if (options.body !== undefined && method !== 'GET') {
    fetchOptions.body = options.body;
  }
  
  console.log(`[API] ${method} ${endpoint}`);
  
  // ============================================================
  // STEP 1: FETCH - Called exactly once
  // ============================================================
  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, fetchOptions);
  } catch (networkError) {
    console.error(`[API] Network error: ${networkError.message}`);
    const error = new Error(`Network error: ${networkError.message}`);
    error.status = 0;
    throw error;
  }
  
  // ============================================================
  // STEP 2: CLONE RESPONSE IMMEDIATELY
  // This protects us from any external scripts (like monitoring)
  // that might read the original response body
  // ============================================================
  const responseClone = response.clone();
  const statusCode = response.status;
  
  console.log(`[API] ${method} ${endpoint} -> ${statusCode}`);
  
  // Handle 401 - clear auth
  if (statusCode === 401) {
    clearAuth();
  }
  
  // ============================================================
  // STEP 3: READ BODY - From the clone, not the original
  // ============================================================
  let bodyText;
  try {
    bodyText = await responseClone.text();
  } catch (readError) {
    console.error(`[API] Body read error: ${readError.message}`);
    const error = new Error(`Failed to read response: ${readError.message}`);
    error.status = statusCode;
    throw error;
  }
  
  // Log truncated body for debugging
  console.log(`[API] Body (truncated): ${bodyText.substring(0, 150)}`);
  
  // ============================================================
  // STEP 4: PARSE JSON - From stored string, not from response
  // ============================================================
  let data;
  try {
    data = JSON.parse(bodyText);
  } catch (parseError) {
    console.error(`[API] JSON parse error: ${parseError.message}`);
    const error = new Error(`Invalid JSON response: ${bodyText.substring(0, 200)}`);
    error.status = response.status;
    error.rawBody = bodyText;
    throw error;
  }
  
  // ============================================================
  // STEP 5: HANDLE ERRORS - Uses parsed data, no re-reading
  // ============================================================
  if (!response.ok) {
    const errorMsg = data.detail || data.message || `Request failed with status ${response.status}`;
    console.error(`[API] Error response: ${errorMsg}`);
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
 * Jobs API
 */
export const jobsAPI = {
  getStatus: async (jobId) => {
    return request(`/jobs/${jobId}/status`);
  },
  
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
 * ============================================================
 * BULLETPROOF JOB POLLING UTILITY
 * ============================================================
 * 
 * GUARANTEES:
 * - Only ONE poll request can be in-flight at a time
 * - Each poll creates a FRESH request (no shared response objects)
 * - Cleanup stops all future polls
 * - No race conditions possible
 */
export const pollJob = (jobId, onUpdate, options = {}) => {
  const {
    intervalMs = 2000,
    maxAttempts = 120,
  } = options;
  
  let attempts = 0;
  let stopped = false;
  let timeoutId = null;
  let requestInFlight = false;
  
  console.log(`[POLL] Starting poll for job ${jobId}`);
  
  const executePoll = async () => {
    // Guard 1: Already stopped
    if (stopped) {
      console.log(`[POLL] ${jobId} - stopped, skipping`);
      return;
    }
    
    // Guard 2: Request already in flight - wait for next cycle
    if (requestInFlight) {
      console.log(`[POLL] ${jobId} - request in flight, scheduling next`);
      if (!stopped) {
        timeoutId = setTimeout(executePoll, intervalMs);
      }
      return;
    }
    
    // Mark request as in-flight
    requestInFlight = true;
    attempts++;
    
    console.log(`[POLL] ${jobId} - attempt ${attempts}/${maxAttempts}`);
    
    try {
      // Get status (this creates a fresh fetch/response)
      const statusData = await jobsAPI.getStatus(jobId);
      
      // Check if stopped during request
      if (stopped) {
        requestInFlight = false;
        return;
      }
      
      const status = statusData.status;
      console.log(`[POLL] ${jobId} - status: ${status}`);
      
      // COMPLETED: Fetch full job data
      if (status === 'completed') {
        stopped = true;
        requestInFlight = false;
        
        // Fresh request for full job data
        const fullJob = await jobsAPI.get(jobId);
        
        onUpdate({
          status: 'completed',
          progress: 100,
          output_data: fullJob.output_data || null,
          error: null,
        });
        return;
      }
      
      // FAILED/CANCELLED: Stop polling
      if (status === 'failed' || status === 'cancelled') {
        stopped = true;
        requestInFlight = false;
        
        onUpdate({
          status: status,
          progress: statusData.progress || 0,
          output_data: null,
          error: statusData.error_message || statusData.error || 'Job failed',
        });
        return;
      }
      
      // STILL RUNNING: Update progress and schedule next poll
      onUpdate({
        status: status,
        progress: statusData.progress || 0,
        output_data: null,
        error: null,
      });
      
      requestInFlight = false;
      
      // Schedule next poll if not maxed out
      if (attempts < maxAttempts && !stopped) {
        timeoutId = setTimeout(executePoll, intervalMs);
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
      console.error(`[POLL] ${jobId} - error:`, err.message);
      requestInFlight = false;
      
      if (!stopped) {
        stopped = true;
        onUpdate({
          status: 'failed',
          progress: 0,
          output_data: null,
          error: err.message || 'Failed to check job status',
        });
      }
    }
  };
  
  // Start first poll immediately
  executePoll();
  
  // Return cleanup function
  return () => {
    console.log(`[POLL] ${jobId} - cleanup called`);
    stopped = true;
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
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

// Default export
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
