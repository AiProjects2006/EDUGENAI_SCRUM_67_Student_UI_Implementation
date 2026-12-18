import { apiRequest } from './api';
import { getCurrentStudentUser } from './AuthService';

const SETTINGS_STORAGE_PREFIX = 'edugenai_student_settings_';

export const resolveStudentSettingsUserId = (user) => {
  const stored = getCurrentStudentUser() || {};
  const raw = user?.id ?? user?.userId ?? stored.id ?? stored.userId ?? 1;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

export const readLocalStudentSettings = (user) => {
  const userId = resolveStudentSettingsUserId(user);
  try {
    const raw = localStorage.getItem(`${SETTINGS_STORAGE_PREFIX}${userId}`);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return {
    userId,
    theme: user?.theme || 'daytime',
    avatar: user?.avatar || 'twemoji:boy',
    voiceGuidanceEnabled: user?.voiceGuidanceEnabled ?? true,
    ambientMusicEnabled: user?.ambientMusicEnabled ?? true,
    missionRemindersEnabled: user?.missionRemindersEnabled ?? true
  };
};

const writeLocalStudentSettings = (userId, settings) => {
  try {
    localStorage.setItem(`${SETTINGS_STORAGE_PREFIX}${userId}`, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
};

/**
 * Fetch persisted student UI settings through API Gateway (:8087) -> Settings Service (:8089)
 * per EduGen AI system architecture diagram.
 */
export async function fetchStudentSettings(user) {
  const userId = resolveStudentSettingsUserId(user);
  const local = readLocalStudentSettings(user);

  try {
    const data = await apiRequest(`/api/settings/user/${userId}`);
    if (data && typeof data === 'object') {
      const normalized = {
        userId,
        theme: data.theme === 'midnight' ? 'midnight' : 'daytime',
        avatar: data.avatar || local.avatar || 'twemoji:boy',
        voiceGuidanceEnabled: data.voiceGuidanceEnabled ?? local.voiceGuidanceEnabled ?? true,
        ambientMusicEnabled: data.ambientMusicEnabled ?? local.ambientMusicEnabled ?? true,
        missionRemindersEnabled: data.missionRemindersEnabled ?? local.missionRemindersEnabled ?? true
      };
      writeLocalStudentSettings(userId, normalized);
      return { data: normalized, source: 'live' };
    }
  } catch {
    // Offline fallback to cached settings
  }

  return { data: local, source: 'local' };
}

/**
 * Persist student UI settings through API Gateway (:8087) -> Settings Service (:8089).
 */
export async function saveStudentSettings(user, updates = {}) {
  const userId = resolveStudentSettingsUserId(user);
  const current = readLocalStudentSettings(user);
  const merged = {
    theme: (updates.theme ?? current.theme) === 'midnight' ? 'midnight' : 'daytime',
    avatar: updates.avatar ?? current.avatar ?? 'twemoji:boy',
    voiceGuidanceEnabled: updates.voiceGuidanceEnabled ?? current.voiceGuidanceEnabled ?? true,
    ambientMusicEnabled: updates.ambientMusicEnabled ?? current.ambientMusicEnabled ?? true,
    missionRemindersEnabled: updates.missionRemindersEnabled ?? current.missionRemindersEnabled ?? true
  };

  writeLocalStudentSettings(userId, { userId, ...merged });

  try {
    const saved = await apiRequest(`/api/settings/user/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(merged)
    });
    if (saved && typeof saved === 'object') {
      const normalized = {
        userId,
        theme: saved.theme === 'midnight' ? 'midnight' : 'daytime',
        avatar: saved.avatar || merged.avatar,
        voiceGuidanceEnabled: saved.voiceGuidanceEnabled ?? merged.voiceGuidanceEnabled,
        ambientMusicEnabled: saved.ambientMusicEnabled ?? merged.ambientMusicEnabled,
        missionRemindersEnabled: saved.missionRemindersEnabled ?? merged.missionRemindersEnabled
      };
      writeLocalStudentSettings(userId, normalized);
      return { data: normalized, source: 'live' };
    }
  } catch {
    // Already persisted locally
  }

  return { data: { userId, ...merged }, source: 'local' };
}

export default {
  fetchStudentSettings,
  saveStudentSettings,
  readLocalStudentSettings
};
