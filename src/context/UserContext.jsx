import React, { createContext, useState, useContext, useEffect } from 'react';
import { getCurrentStudentUser, logoutStudent } from '../services/AuthService';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = getCurrentStudentUser();
    if (saved) {
      return {
        fullName: saved.fullName || saved.username || 'Alex Explorer',
        grade: saved.grade || 'Grade 4',
        email: saved.email || 'student@edugenai.com',
        avatar: saved.avatar || 'twemoji:boy',
        theme: saved.theme || 'daytime',
        voiceGuidanceEnabled: saved.voiceGuidanceEnabled ?? true,
        ambientMusicEnabled: saved.ambientMusicEnabled ?? true,
        missionRemindersEnabled: saved.missionRemindersEnabled ?? true,
        ...saved
      };
    }
    return {
      fullName: 'Alex Explorer',
      grade: 'Grade 4',
      email: 'student@edugenai.com',
      avatar: 'twemoji:boy',
      theme: 'daytime',
      voiceGuidanceEnabled: true,
      ambientMusicEnabled: true,
      missionRemindersEnabled: true
    };
  });

  useEffect(() => {
    if (user.theme === 'midnight') {
      document.body.classList.add('midnight-theme');
    } else {
      document.body.classList.remove('midnight-theme');
    }
  }, [user.theme]);

  const updateUser = (newData) => {
    setUser((prev) => {
      const updated = { ...prev, ...newData };
      try {
        localStorage.setItem('current_user', JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  };

  const logout = () => {
    logoutStudent();
    setUser({
      fullName: 'Explorer',
      grade: 'Grade 4',
      email: '',
      avatar: 'twemoji:boy',
      theme: 'daytime',
      voiceGuidanceEnabled: true,
      ambientMusicEnabled: true,
      missionRemindersEnabled: true
    });
  };

  return (
    <UserContext.Provider value={{ user, updateUser, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
