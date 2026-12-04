import { useState, useEffect, useCallback } from 'react';

const LEVEL_STORAGE_KEY = 'sportlens_level';
const LEVEL_EVENT_NAME = 'sportlens_level_change';

export function useLearnerLevel() {
  const [level, setLevelState] = useState(() => {
    if (typeof window === 'undefined') return 'basic';
    return localStorage.getItem(LEVEL_STORAGE_KEY) || localStorage.getItem('mathlens_level') || 'basic';
  });

  useEffect(() => {
    const handleSync = (e) => {
      if (e?.detail) {
        setLevelState(e.detail);
      } else {
        setLevelState(localStorage.getItem(LEVEL_STORAGE_KEY) || localStorage.getItem('mathlens_level') || 'basic');
      }
    };
    window.addEventListener(LEVEL_EVENT_NAME, handleSync);
    window.addEventListener('mathlens_level_change', handleSync);
    return () => {
      window.removeEventListener(LEVEL_EVENT_NAME, handleSync);
      window.removeEventListener('mathlens_level_change', handleSync);
    };
  }, []);

  const setLevel = useCallback((nextLevel) => {
    setLevelState(nextLevel);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LEVEL_STORAGE_KEY, nextLevel);
      window.dispatchEvent(new CustomEvent(LEVEL_EVENT_NAME, { detail: nextLevel }));
    }
  }, []);

  const toggleLevel = useCallback(() => {
    setLevel(level === 'advanced' ? 'basic' : 'advanced');
  }, [level, setLevel]);

  return { level, setLevel, toggleLevel };
}
