import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { getCurrentStudentUser } from '../services/AuthService';
import {
  fetchStudentSettings,
  readLocalStudentSettings,
  saveStudentSettings
} from '../services/SettingsService';

const UserContext = createContext();

const SETTINGS_KEYS = [
  'theme',
  'avatar',
  'voiceGuidanceEnabled',
  'ambientMusicEnabled',
  'missionRemindersEnabled'
];

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = getCurrentStudentUser() || {};
    const localSettings = readLocalStudentSettings(stored);
    return {
      fullName: 'Alex Explorer',
      grade: 'Grade 4',
      email: 'alex.explorer@school.edu',
      password: 'password123',
      phone: '(+1) 234 567 890',
      ...stored,
      avatar: localSettings.avatar || stored.avatar || 'twemoji:boy',
      theme: localSettings.theme || stored.theme || 'daytime',
      voiceGuidanceEnabled: localSettings.voiceGuidanceEnabled ?? true,
      ambientMusicEnabled: localSettings.ambientMusicEnabled ?? true,
      missionRemindersEnabled: localSettings.missionRemindersEnabled ?? true
    };
  });

  useEffect(() => {
    if (user.theme === 'midnight') {
      document.body.classList.add('midnight-theme');
    } else {
      document.body.classList.remove('midnight-theme');
    }
  }, [user.theme]);

  // Hydrate persisted student settings from Settings Service (:8089 via API Gateway :8087)
  useEffect(() => {
    let active = true;
    fetchStudentSettings(user)
      .then((res) => {
        if (!active || !res?.data) return;
        setUser((prev) => ({
          ...prev,
          theme: res.data.theme || prev.theme,
          avatar: res.data.avatar || prev.avatar,
          voiceGuidanceEnabled: res.data.voiceGuidanceEnabled ?? prev.voiceGuidanceEnabled,
          ambientMusicEnabled: res.data.ambientMusicEnabled ?? prev.ambientMusicEnabled,
          missionRemindersEnabled: res.data.missionRemindersEnabled ?? prev.missionRemindersEnabled
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user.id, user.userId]);

  useEffect(() => {
    const syncFromStorage = () => {
      const saved = getCurrentStudentUser();
      if (!saved) return;
      const localSettings = readLocalStudentSettings(saved);
      setUser((prev) => ({
        ...prev,
        ...saved,
        grade: saved.grade || prev.grade || 'Grade 4',
        avatar: localSettings.avatar || saved.avatar || prev.avatar || 'twemoji:boy',
        theme: localSettings.theme || saved.theme || prev.theme || 'daytime',
        voiceGuidanceEnabled: localSettings.voiceGuidanceEnabled ?? prev.voiceGuidanceEnabled,
        ambientMusicEnabled: localSettings.ambientMusicEnabled ?? prev.ambientMusicEnabled,
        missionRemindersEnabled: localSettings.missionRemindersEnabled ?? prev.missionRemindersEnabled
      }));
    };
    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, []);

  const updateUser = useCallback((newData) => {
    setUser((prev) => {
      const next = { ...prev, ...newData };
      const hasSettingsChange = SETTINGS_KEYS.some((key) =>
        Object.prototype.hasOwnProperty.call(newData || {}, key)
      );
      if (hasSettingsChange) {
        saveStudentSettings(next, {
          theme: next.theme,
          avatar: next.avatar,
          voiceGuidanceEnabled: next.voiceGuidanceEnabled,
          ambientMusicEnabled: next.ambientMusicEnabled,
          missionRemindersEnabled: next.missionRemindersEnabled
        }).catch(() => {});
      }
      return next;
    });
  }, []);

  return (
    <UserContext.Provider value={{ user, updateUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
