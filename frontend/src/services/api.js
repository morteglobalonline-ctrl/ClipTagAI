/**
 * ClipTagAI API Service
 * XHR-ONLY IMPLEMENTATION - No Fetch API
 * 
 * REASON: Emergent platform monitoring scripts consume Fetch response bodies
 * before our code can read them. XHR is not intercepted.
 * 
 * RULES:
 * 1. NO fetch() anywhere
 * 2. NO response.text() / response.json() / response.clone()
 * 3. ALL requests go through xhrRequest()
 * 4. Parse via JSON.parse(xhr.responseText)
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
 * CORE XHR REQUEST HELPER - THE ONLY WAY TO MAKE API CALLS
 * ============================================================
 * 
 * Uses XMLHttpRequest instead of Fetch to avoid Emergent
 * platform's response body interception.
 * 
 * @param {string} method - HTTP method (GET, POST, PATCH, DELETE)
 * @param {string} endpoint - API endpoint (e.g., '/auth/login')
 * @param {object} options - { headers, body }
 * @returns {Promise<any>} - Parsed JSON response
 */
const xhrRequest = (method, endpoint, options = {}) => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const url = `${API_URL}${endpoint}`;
    const token = getToken();
    const isFormData = options.body instanceof FormData;
    
    console.log(`[XHR] ${method} ${endpoint}`);
    
    xhr.open(method, url, true);
    
    // Set headers
    // IMPORTANT: Do NOT set Content-Type for FormData - browser handles it
    if (!isFormData) {
      xhr.setRequestHeader('Content-Type', 'application/json');
    }
    
    // Add auth token if present
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    
    // Add custom headers
    if (options.headers) {
      Object.entries(options.headers).forEach(([key, value]) => {
        xhr.setRequestHeader(key, value);
      });
    }
    
    // Handle response
    xhr.onreadystatechange = function() {
      if (xhr.readyState !== 4) return;
      
      const status = xhr.status;
      const responseText = xhr.responseText;
      
      console.log(`[XHR] ${method} ${endpoint} -> ${status}`);
      console.log(`[XHR] Response (truncated): ${responseText.substring(0, 150)}`);
      
      // Handle 401 - clear auth
      if (status === 401) {
        clearAuth();
      }
      
      // Handle network errors (status 0)
      if (status === 0) {
        reject(new Error('Network error - request failed'));
        return;
      }
      
      // Parse JSON response
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error(`[XHR] JSON parse error:`, parseError.message);
        const error = new Error(`Invalid JSON response: ${responseText.substring(0, 200)}`);
        error.status = status;
        error.rawResponse = responseText;
        reject(error);
        return;
      }
      
      // Handle non-OK responses
      if (status < 200 || status >= 300) {
        const errorMsg = data.detail || data.message || `Request failed with status ${status}`;
        console.error(`[XHR] Error response: ${errorMsg}`);
        const error = new Error(errorMsg);
        error.status = status;
        error.data = data;
        reject(error);
        return;
      }
      
      resolve(data);
    };
    
    // Handle XHR errors
    xhr.onerror = function() {
      console.error(`[XHR] Request error for ${endpoint}`);
      reject(new Error('Network request failed'));
    };
    
    xhr.ontimeout = function() {
      console.error(`[XHR] Request timeout for ${endpoint}`);
      reject(new Error('Request timed out'));
    };
    
    // Set timeout (60 seconds)
    xhr.timeout = 60000;
    
    // Send request
    if (options.body) {
      if (isFormData) {
        // FormData - send as-is, browser sets correct Content-Type with boundary
        xhr.send(options.body);
      } else if (typeof options.body === 'string') {
        // Already stringified JSON
        xhr.send(options.body);
      } else {
        // Object - stringify it
        xhr.send(JSON.stringify(options.body));
      }
    } else {
      xhr.send();
    }
  });
};

/**
 * Auth API
 */
export const authAPI = {
  register: async (email, password, name) => {
    const data = await xhrRequest('POST', '/auth/register', {
      body: JSON.stringify({ email, password, name }),
    });
    setToken(data.token.access_token);
    setUser(data.user);
    return data;
  },
  
  login: async (email, password) => {
    const data = await xhrRequest('POST', '/auth/login', {
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token.access_token);
    setUser(data.user);
    return data;
  },
  
  getMe: async () => {
    return xhrRequest('GET', '/auth/me');
  },
  
  getCredits: async () => {
    return xhrRequest('GET', '/auth/credits');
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
    return xhrRequest('POST', '/projects', {
      body: JSON.stringify({ name, type, settings }),
    });
  },
  
  list: async (page = 1, perPage = 20) => {
    return xhrRequest('GET', `/projects?page=${page}&per_page=${perPage}`);
  },
  
  get: async (projectId) => {
    return xhrRequest('GET', `/projects/${projectId}`);
  },
  
  update: async (projectId, updates) => {
    return xhrRequest('PATCH', `/projects/${projectId}`, {
      body: JSON.stringify(updates),
    });
  },
  
  delete: async (projectId) => {
    return xhrRequest('DELETE', `/projects/${projectId}`);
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
    
    // FormData upload - DO NOT set Content-Type header
    return xhrRequest('POST', '/videos/upload', {
      body: formData,
    });
  },
  
  fromUrl: async (url, projectId = null) => {
    return xhrRequest('POST', '/videos/from-url', {
      body: JSON.stringify({ url, project_id: projectId }),
    });
  },
  
  list: async (projectId = null) => {
    const params = projectId ? `?project_id=${projectId}` : '';
    return xhrRequest('GET', `/videos${params}`);
  },
  
  get: async (videoId) => {
    return xhrRequest('GET', `/videos/${videoId}`);
  },
};

/**
 * Tools API - Submit tool jobs
 */
export const toolsAPI = {
  splitScreen: async ({ layout, topVideoUrl, bottomVideoUrl }) => {
    return xhrRequest('POST', '/tools/split-screen', {
      body: JSON.stringify({
        layout,
        top_video_url: topVideoUrl,
        bottom_video_url: bottomVideoUrl,
      }),
    });
  },
  
  voiceover: async ({ text, language, gender }) => {
    return xhrRequest('POST', '/tools/voiceover', {
      body: JSON.stringify({ text, language, gender }),
    });
  },
  
  autoClip: async ({ videoUrl, numClips, clipDurationMin, clipDurationMax }) => {
    return xhrRequest('POST', '/tools/auto-clip', {
      body: JSON.stringify({
        video_url: videoUrl,
        num_clips: numClips,
        clip_duration_min: clipDurationMin,
        clip_duration_max: clipDurationMax,
      }),
    });
  },
  
  transcription: async ({ videoUrl, language }) => {
    return xhrRequest('POST', '/tools/transcription', {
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
    return xhrRequest('GET', `/jobs/${jobId}/status`);
  },
  
  get: async (jobId) => {
    return xhrRequest('GET', `/jobs/${jobId}`);
  },
  
  list: async (projectId = null) => {
    const params = projectId ? `?project_id=${projectId}` : '';
    return xhrRequest('GET', `/jobs${params}`);
  },
  
  cancel: async (jobId) => {
    return xhrRequest('POST', `/jobs/${jobId}/cancel`);
  },
};

/**
 * Ingest API
 */
export const ingestAPI = {
  youtube: async (url) => {
    return xhrRequest('POST', '/ingest/youtube', {
      body: JSON.stringify({ url }),
    });
  },
  
  youtubeInfo: async (url) => {
    return xhrRequest('POST', '/ingest/youtube/info', {
      body: JSON.stringify({ url }),
    });
  },
};

/**
 * ============================================================
 * JOB POLLING UTILITY - XHR Based
 * ============================================================
 * 
 * Polls job status using XHR requests.
 * 
 * Flow:
 * 1. Poll /jobs/{id}/status for lightweight status check
 * 2. When status === 'completed', fetch /jobs/{id} for full data
 * 3. Call onUpdate callback with job state
 * 
 * @param {string} jobId - The job ID to poll
 * @param {function} onUpdate - Callback: (job) => void
 * @param {object} options - { intervalMs, maxAttempts }
 * @returns {function} - Cleanup function to stop polling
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
    // Guard: Already stopped
    if (stopped) {
      console.log(`[POLL] ${jobId} - stopped, exiting`);
      return;
    }
    
    // Guard: Request in flight - schedule next poll
    if (requestInFlight) {
      console.log(`[POLL] ${jobId} - request in flight, waiting`);
      if (!stopped) {
        timeoutId = setTimeout(executePoll, intervalMs);
      }
      return;
    }
    
    requestInFlight = true;
    attempts++;
    
    console.log(`[POLL] ${jobId} - attempt ${attempts}/${maxAttempts}`);
    
    try {
      // Get status via XHR
      const statusData = await jobsAPI.getStatus(jobId);
      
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
      
      // STILL RUNNING: Update progress
      onUpdate({
        status: status,
        progress: statusData.progress || 0,
        output_data: null,
        error: null,
      });
      
      requestInFlight = false;
      
      // Schedule next poll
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
