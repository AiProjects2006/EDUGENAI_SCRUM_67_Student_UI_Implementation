import React, { createContext, useState, useContext, useEffect } from 'react';
import { getCurrentStudentUser } from '../services/AuthService';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState({
    fullName: 'Alex Explorer',
    grade: 'Grade 4',
    email: 'alex.explorer@school.edu',
    password: 'password123',
    phone: '(+1) 234 567 890',
    avatar: 'twemoji:boy',
    theme: 'daytime',
    voiceGuidanceEnabled: true,
    ambientMusicEnabled: true,
    missionRemindersEnabled: true
  });

  useEffect(() => {
    if (user.theme === 'midnight') {
      document.body.classList.add('midnight-theme');
    } else {
      document.body.classList.remove('midnight-theme');
    }
  }, [user.theme]);

  useEffect(() => {
    const syncFromStorage = () => {
      const saved = getCurrentStudentUser();
      if (!saved) return;
      setUser((prev) => ({
        ...prev,
        ...saved,
        grade: saved.grade || prev.grade || 'Grade 4',
        avatar: saved.avatar || prev.avatar || 'twemoji:boy',
        theme: saved.theme || prev.theme || 'daytime'
      }));
    };
    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, []);

  const updateUser = (newData) => {
    setUser((prev) => ({ ...prev, ...newData }));
  };

  return (
    <UserContext.Provider value={{ user, updateUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
