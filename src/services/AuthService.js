<<<<<<< Updated upstream
=======
/**
 * AuthService for Student UI
 * Real Keycloak OIDC Authentication & EduGenAI User Service Integration
 */

const KEYCLOAK_URL = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8090';
const KEYCLOAK_REALM = import.meta.env.VITE_KEYCLOAK_REALM || 'ai-learning-platform';
const KEYCLOAK_CLIENT_ID = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'edugenai-frontend';
const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8087';
const USER_SERVICE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';

/**
 * Safely parse a base64 encoded JWT payload
 */
export function parseJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

/**
 * Authenticate student via Keycloak Direct Access Grant or User Service backend
 */
export async function loginStudent({ usernameOrEmail, password }) {
  if (!usernameOrEmail || !password) {
    throw new Error('Please enter both your email/username and password.');
  }

  const cleanUser = usernameOrEmail.trim();
  let tokenData = null;
  let decodedToken = null;

  // 1. Direct Grant to Keycloak OIDC endpoint (:8090)
  try {
    const tokenUrl = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`;
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', KEYCLOAK_CLIENT_ID);
    params.append('username', cleanUser);
    params.append('password', password);
    params.append('scope', 'openid profile email');

    const kcResp = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });

    if (kcResp.ok) {
      tokenData = await kcResp.json();
      decodedToken = parseJwtPayload(tokenData.access_token);
    } else {
      const errBody = await kcResp.json().catch(() => ({}));
      if (errBody.error === 'invalid_grant') {
        throw new Error('Invalid username/email or password.');
      }
    }
  } catch (kcErr) {
    if (kcErr.message.includes('Invalid username/email')) {
      throw kcErr;
    }
    console.warn('Keycloak direct grant unreachable from browser, falling back to User Service:', kcErr.message);
  }

  // 2. If Keycloak Direct Grant succeeded, verify STUDENT role
  if (tokenData && tokenData.access_token) {
    const roles = decodedToken?.realm_access?.roles || [];
    const isStudent = roles.includes('STUDENT');
    const isCreator = roles.includes('CONTENT_CREATOR');
    const isAdmin = roles.includes('ADMIN');

    if (!isStudent && (isCreator || isAdmin)) {
      const roleName = isCreator ? 'Content Creator' : 'Administrator';
      throw new Error(`This account is registered as a ${roleName}. Please sign in through the ${roleName} portal.`);
    }

    const studentUser = {
      username: decodedToken?.preferred_username || cleanUser,
      email: decodedToken?.email || (cleanUser.includes('@') ? cleanUser : `${cleanUser}@student.edugenai.local`),
      fullName: decodedToken?.name || decodedToken?.preferred_username || cleanUser,
      role: 'STUDENT'
    };

    localStorage.setItem('access_token', tokenData.access_token);
    if (tokenData.refresh_token) {
      localStorage.setItem('refresh_token', tokenData.refresh_token);
    }
    localStorage.setItem('user_role', 'STUDENT');
    localStorage.setItem('current_user', JSON.stringify(studentUser));

    // Async sync with MySQL in background (non-blocking)
    syncSessionWithBackend(tokenData.access_token, tokenData.refresh_token).catch(() => {});

    return {
      success: true,
      token: tokenData.access_token,
      user: studentUser,
      provider: 'keycloak'
    };
  }

  // 3. Fallback: Authenticate via API Gateway (:8087) -> User Service (:8081)
  const endpoints = [
    `${GATEWAY_URL}/api/users/login`,
    'http://localhost:8081/api/users/login',
    'http://localhost:8081/api/auth/login',
    `${USER_SERVICE_URL.replace(/\/api\/?$/, '')}/api/users/login`
  ];

  let lastError = null;
  for (const url of endpoints) {
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrUsername: cleanUser,
          password: password,
          expectedRole: 'STUDENT'
        })
      });

      if (resp.ok) {
        const body = await resp.json();
        const rawUser = body.user || {};
        const profile = {
          ...rawUser,
          username: rawUser.username || cleanUser,
          email: rawUser.email || (cleanUser.includes('@') ? cleanUser : `${cleanUser}@student.edu`),
          fullName:
            rawUser.fullName ||
            [rawUser.firstName, rawUser.lastName].filter(Boolean).join(' ').trim() ||
            rawUser.username ||
            cleanUser.split('@')[0],
          role: 'STUDENT'
        };

        const token = body.accessToken || `session_${Date.now()}`;
        localStorage.setItem('access_token', token);
        if (body.refreshToken) {
          localStorage.setItem('refresh_token', body.refreshToken);
        }
        localStorage.setItem('user_role', 'STUDENT');
        localStorage.setItem('current_user', JSON.stringify(profile));

        return {
          success: true,
          token: token,
          user: profile,
          provider: body.authProvider || 'user-service'
        };
      } else {
        const contentType = resp.headers.get('content-type') || '';
        const errText = await resp.text().catch(() => '');

        // If gateway or proxy returned 404 or HTML error, continue to next fallback endpoint
        if (resp.status === 404 || contentType.includes('text/html') || errText.includes('<html>')) {
          console.warn(`Endpoint ${url} returned ${resp.status} (HTML/404), trying next fallback...`);
          lastError = new Error('Invalid email or password.');
          continue;
        }

        let errMsg = 'Invalid email or password.';
        try {
          const parsed = JSON.parse(errText);
          errMsg = parsed.message || parsed.error || errMsg;
        } catch (_) {
          if (errText && !errText.includes('<html>')) errMsg = errText;
        }
        lastError = new Error(errMsg);
        break; // Stop looping on real rejection
      }
    } catch (netErr) {
      lastError = netErr;
    }
  }

  throw lastError || new Error('Invalid email or password. Please verify your credentials.');
}

/**
 * Register a new student in User Service DB and Keycloak
 */
export async function registerStudent({
  firstName,
  lastName,
  username,
  email,
  password,
  contactNumber
}) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanUsername = username?.trim() || cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '');

  const payload = {
    firstName: firstName?.trim() || 'Student',
    lastName: lastName?.trim() || 'Explorer',
    username: cleanUsername,
    email: cleanEmail,
    password: password,
    contactNumber: contactNumber || '0771234567',
    role: 'STUDENT'
  };

  // API Gateway (:8087) first per Architecture.jpeg, then direct User Service (:8081) fallback
  const endpoints = [
    `${GATEWAY_URL}/api/users/register`,
    'http://localhost:8081/api/users/register',
    'http://localhost:8081/api/auth/register',
    `${USER_SERVICE_URL.replace(/\/api\/?$/, '')}/api/users/register`
  ];

  let lastError = null;
  for (const url of endpoints) {
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (resp.ok) {
        const body = await resp.json().catch(() => ({}));
        const rawUser = body.user || {};

        const studentProfile = {
          ...rawUser,
          username: rawUser.username || cleanUsername,
          email: rawUser.email || cleanEmail,
          fullName:
            rawUser.fullName ||
            [rawUser.firstName, rawUser.lastName].filter(Boolean).join(' ').trim() ||
            `${payload.firstName} ${payload.lastName}`.trim(),
          role: 'STUDENT'
        };

        if (body.accessToken) {
          localStorage.setItem('access_token', body.accessToken);
          if (body.refreshToken) {
            localStorage.setItem('refresh_token', body.refreshToken);
          }
          localStorage.setItem('user_role', 'STUDENT');
          localStorage.setItem('current_user', JSON.stringify(studentProfile));
        }

        return {
          success: true,
          message: body.message || 'Registration successful!',
          user: studentProfile,
          token: body.accessToken
        };
      } else {
        const contentType = resp.headers.get('content-type') || '';
        const errText = await resp.text().catch(() => '');

        // If an endpoint returned 404 or HTML (like an intermediate nginx proxy), continue to next fallback
        if (resp.status === 404 || contentType.includes('text/html') || errText.includes('<html>')) {
          console.warn(`Endpoint ${url} returned ${resp.status} (HTML/404), trying next fallback...`);
          lastError = new Error('Registration endpoint not found on proxy.');
          continue;
        }

        let errMsg = 'Registration failed.';
        try {
          const parsed = JSON.parse(errText);
          errMsg = parsed.message || parsed.error || errMsg;
        } catch (_) {
          if (errText && !errText.includes('<html>')) errMsg = errText;
        }
        lastError = new Error(errMsg);
        break; // Stop looping if backend rejected with duplicate email or validation error
      }
    } catch (netErr) {
      lastError = netErr;
    }
  }

  throw lastError || new Error('Unable to connect to registration service. Please ensure the backend is running.');
}

/**
 * Sync Keycloak session with backend User DB
 */
async function syncSessionWithBackend(accessToken, refreshToken) {
  const syncUrls = [
    `${GATEWAY_URL}/api/users/keycloak-sync`,
    'http://localhost:8081/api/users/keycloak-sync',
    'http://localhost:8081/api/auth/keycloak-sync',
    `${USER_SERVICE_URL.replace(/\/api\/?$/, '')}/api/users/keycloak-sync`
  ];
  for (const url of syncUrls) {
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, refreshToken, expectedRole: 'STUDENT' })
      });
      if (resp.ok) {
        const body = await resp.json().catch(() => ({}));
        if (body && body.user) {
          try {
            const existing = JSON.parse(localStorage.getItem('current_user') || '{}');
            const merged = {
              ...existing,
              ...body.user,
              fullName:
                body.user.fullName ||
                [body.user.firstName, body.user.lastName].filter(Boolean).join(' ').trim() ||
                existing.fullName ||
                body.user.username,
              role: 'STUDENT'
            };
            localStorage.setItem('current_user', JSON.stringify(merged));
            window.dispatchEvent(new Event('storage'));
          } catch (_) {}
        }
        return;
      }
    } catch (_) {}
  }
}

/**
 * Log out student from Keycloak and local browser storage
 */
export async function logoutStudent() {
  const refreshToken = localStorage.getItem('refresh_token');

  if (refreshToken) {
    try {
      const logoutUrl = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/logout`;
      const params = new URLSearchParams();
      params.append('client_id', KEYCLOAK_CLIENT_ID);
      params.append('refresh_token', refreshToken);

      await fetch(logoutUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      });
    } catch (e) {
      console.debug('Background Keycloak logout note:', e.message);
    }
  }

  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user_role');
  localStorage.removeItem('current_user');
  localStorage.removeItem('ocean_progress');
  sessionStorage.clear();
}

/**
 * Check if a student is currently authenticated
 */
export function isStudentAuthenticated() {
  const token = localStorage.getItem('access_token');
  const role = localStorage.getItem('user_role');
  if (!token) return false;
  return role === 'STUDENT' || role === null;
}

/**
 * Retrieve current logged-in student user object
 */
export function getCurrentStudentUser() {
  try {
    const raw = localStorage.getItem('current_user');
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
}

/**
 * Return authorization headers for calling backend microservices
 */
export function getAuthHeaders() {
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default {
  loginStudent,
  registerStudent,
  logoutStudent,
  isStudentAuthenticated,
  getCurrentStudentUser,
  getAuthHeaders,
  parseJwtPayload
};
>>>>>>> Stashed changes
