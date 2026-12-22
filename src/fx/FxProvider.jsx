import { useCallback, useLayoutEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { FxContext } from './fxContext';

const KEY = 'fx-mode';

// Start in lite mode on devices that ask for less motion or data, or are very low end.
function initialMode() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'full' || saved === 'lite') return saved;
  } catch {
    /* storage can be blocked */
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData;
  const weak = (navigator.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2;
  return reduced || saveData || weak ? 'lite' : 'full';
}

export default function FxProvider({ children }) {
  const [mode, setMode] = useState(initialMode);

  useLayoutEffect(() => {
    document.documentElement.dataset.fx = mode;
  }, [mode]);

  const toggle = useCallback(() => {
    setMode((m) => {
      const next = m === 'full' ? 'lite' : 'full';
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* storage can be blocked */
      }
      return next;
    });
  }, []);

  const full = mode === 'full';

  return (
    <FxContext.Provider value={{ full, toggle }}>
      <MotionConfig reducedMotion={full ? 'never' : 'always'}>{children}</MotionConfig>
    </FxContext.Provider>
  );
}
