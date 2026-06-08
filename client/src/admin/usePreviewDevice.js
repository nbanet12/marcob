import { useState, useCallback } from 'react';

const STORAGE_KEY = 'marcob-admin-preview-device';

export function usePreviewDevice(defaultDevice = 'mobile') {
  const [device, setDeviceState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'web' || saved === 'mobile' ? saved : defaultDevice;
    } catch {
      return defaultDevice;
    }
  });

  const setDevice = useCallback((next) => {
    setDeviceState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  return [device, setDevice];
}
