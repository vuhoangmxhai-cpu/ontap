import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [userProgress, setUserProgress] = useState(() => {
    const saved = localStorage.getItem('dthu_civil_law_progress');
    return saved ? JSON.parse(saved) : {
      completedModules: [],
      quizScores: {},
      studyStreak: 0,
      lastStudyDate: null,
      bookmarks: []
    };
  });

  useEffect(() => {
    localStorage.setItem('dthu_civil_law_progress', JSON.stringify(userProgress));
  }, [userProgress]);

  const updateProgress = (moduleId, score) => {
    setUserProgress(prev => {
      const newScores = { ...prev.quizScores, [moduleId]: Math.max(prev.quizScores[moduleId] || 0, score) };
      const newCompleted = score >= 80 && !prev.completedModules.includes(moduleId) 
        ? [...prev.completedModules, moduleId] 
        : prev.completedModules;
      
      return { ...prev, quizScores: newScores, completedModules: newCompleted };
    });
  };

  const addBookmark = (item) => {
    setUserProgress(prev => ({
      ...prev,
      bookmarks: [...prev.bookmarks, item]
    }));
  };

  return (
    <AppContext.Provider value={{ userProgress, updateProgress, addBookmark }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
