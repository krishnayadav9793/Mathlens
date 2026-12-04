import { useState, useEffect, useCallback } from 'react';

const LEVEL_STORAGE_KEY = 'mathlens_level';
const LEVEL_EVENT_NAME = 'mathlens_level_change';

/**
 * Shared Basic/Advanced learner track hook synchronized across all MathLens domains.
 */
export function useLearnerLevel(controlledLevel) {
  const [level, setLevelState] = useState(() => {
    if (controlledLevel) return controlledLevel;
    if (typeof window === 'undefined') return 'basic';
    return localStorage.getItem(LEVEL_STORAGE_KEY) || 'basic';
  });

  useEffect(() => {
    if (controlledLevel) {
      setLevelState(controlledLevel);
      return;
    }
    const handleSync = (e) => {
      if (e?.detail) {
        setLevelState(e.detail);
      } else {
        setLevelState(localStorage.getItem(LEVEL_STORAGE_KEY) || 'basic');
      }
    };
    window.addEventListener(LEVEL_EVENT_NAME, handleSync);
    window.addEventListener('sportlens_level_change', handleSync);
    return () => {
      window.removeEventListener(LEVEL_EVENT_NAME, handleSync);
      window.removeEventListener('sportlens_level_change', handleSync);
    };
  }, [controlledLevel]);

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
