import React, { createContext, useContext, useState, useEffect } from 'react';

const SavedContext = createContext();

export const useSaved = () => useContext(SavedContext);

export const SavedProvider = ({ children }) => {
  const [savedItems, setSavedItems] = useState(() => {
    try {
      const local = localStorage.getItem('edugen_saved');
      const parsed = local ? JSON.parse(local) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('edugen_saved', JSON.stringify(savedItems));
    } catch (_) {}
  }, [savedItems]);

  const saveItem = (item) => {
    setSavedItems((prev) => {
      // Prevent duplicates
      if (prev.find(i => String(i.id) === String(item.id) && i.type === item.type)) {
        return prev;
      }
      return [...prev, { ...item, time: 'Saved just now', timestamp: Date.now() }];
    });
  };

  const removeItem = (id, type) => {
    setSavedItems((prev) => prev.filter(item => !(String(item.id) === String(id) && item.type === type)));
  };

  const isSaved = (id, type) => {
    return savedItems.some(item => String(item.id) === String(id) && item.type === type);
  };

  return (
    <SavedContext.Provider value={{ savedItems, saveItem, removeItem, isSaved }}>
      {children}
    </SavedContext.Provider>
  );
};
