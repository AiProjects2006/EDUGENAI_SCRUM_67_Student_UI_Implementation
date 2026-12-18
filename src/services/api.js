const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8087';
const ACTIVITY_SERVICE_URL = import.meta.env.VITE_ACTIVITY_SERVICE_URL || 'http://localhost:8083';
const PROGRESS_SERVICE_URL = import.meta.env.VITE_PROGRESS_SERVICE_URL || 'http://localhost:8088';
<<<<<<< Updated upstream
=======
const SETTINGS_SERVICE_URL = import.meta.env.VITE_SETTINGS_SERVICE_URL || 'http://localhost:8089';
const NOTIFICATION_SERVICE_URL = import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8093';
>>>>>>> Stashed changes
const ANSWER_ANALYSIS_SERVICE_URL =
  import.meta.env.VITE_ANSWER_ANALYSIS_SERVICE_URL || 'http://localhost:8091';

const isValidJwt = (token) => {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0].length < 8) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (payload && typeof payload.exp === 'number') {
      return payload.exp * 1000 > Date.now() + 15000;
    }
    return true;
  } catch (_) {
    return false;
  }
};

const resolveDirectFallbackUrl = (path) => {
  if (typeof path !== 'string' || path.startsWith('http')) return null;
  if (path.startsWith('/api/v1/activities')) {
    return `${ACTIVITY_SERVICE_URL}${path}`;
  }
  if (path.startsWith('/api/v1/progress')) {
    return `${PROGRESS_SERVICE_URL}${path}`;
  }
<<<<<<< Updated upstream
=======
  if (path.startsWith('/api/settings') || path.startsWith('/api/v1/settings')) {
    return `${SETTINGS_SERVICE_URL}${path}`;
  }
  if (path.startsWith('/api/notifications') || path.startsWith('/api/v1/notifications')) {
    return `${NOTIFICATION_SERVICE_URL}${path}`;
  }
>>>>>>> Stashed changes
  if (path.startsWith('/api/answer-analysis') || path.startsWith('/api/v1/answer-analysis')) {
    return `${ANSWER_ANALYSIS_SERVICE_URL}${path}`;
  }
  return null;
};

/**
 * Base request utility for communicating with backend services through the API Gateway
 */
export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const rawToken = localStorage.getItem('access_token') || localStorage.getItem('token');
  const token = isValidJwt(rawToken) ? rawToken : null;

  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const url = path.startsWith('http') ? path : `${GATEWAY_URL}${path}`;
  const directFallbackUrl = resolveDirectFallbackUrl(path);

  try {
    const response = await fetch(url, {
      ...options,
      method,
      headers,
      cache: 'no-store'
    });

    if (!response.ok) {
      if (response.status === 401 && headers.Authorization) {
        const retryHeaders = { ...headers };
        delete retryHeaders.Authorization;
        const retryResp = await fetch(url, { ...options, method, headers: retryHeaders, cache: 'no-store' });
        if (retryResp.ok) {
          return await retryResp.json();
        }
      }

      if (directFallbackUrl) {
        const directResp = await fetch(directFallbackUrl, { ...options, method, headers, cache: 'no-store' });
        if (directResp.ok) {
          return await directResp.json();
        }
      }
      const errText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errText || response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    if (directFallbackUrl) {
      try {
        const directResp = await fetch(directFallbackUrl, { ...options, method, headers, cache: 'no-store' });
        if (directResp.ok) {
          return await directResp.json();
        }
      } catch (_) {
        // Fall through to throw original error
      }
    }
    throw error;
  }
}

export default { apiRequest };
