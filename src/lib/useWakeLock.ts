import { useCallback, useEffect, useState } from 'react';

/**
 * Keeps the barra screen on (Screen Wake Lock API). The browser drops the lock when the tab is
 * hidden, so it is requested again when the tab comes back, as long as the barista wants it.
 */
export function useWakeLock() {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const [wanted, setWanted] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!wanted || !supported) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const onRelease = () => setActive(false);

    const acquire = () => {
      if (lock && !lock.released) return;
      navigator.wakeLock.request('screen').then(
        (sentinel) => {
          if (cancelled) {
            void sentinel.release();
            return;
          }
          lock = sentinel;
          sentinel.addEventListener('release', onRelease);
          setActive(true);
        },
        () => setActive(false),
      );
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') acquire();
    };

    acquire();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release();
    };
  }, [wanted, supported]);

  const toggle = useCallback(() => setWanted((w) => !w), []);
  return { supported, active: wanted && active, wanted, toggle };
}
