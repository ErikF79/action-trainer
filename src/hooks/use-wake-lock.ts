'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function useWakeLock() {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const wantedRef = useRef(false);

  useEffect(() => {
    setSupported(typeof navigator !== 'undefined' && 'wakeLock' in navigator);
  }, []);

  const request = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return false;
    wantedRef.current = true;
    try {
      sentinelRef.current = await navigator.wakeLock.request('screen');
      sentinelRef.current.addEventListener('release', () => {
        sentinelRef.current = null;
        setActive(false);
      });
      setActive(true);
      return true;
    } catch {
      setActive(false);
      return false;
    }
  }, []);

  const release = useCallback(async () => {
    wantedRef.current = false;
    try {
      await sentinelRef.current?.release();
    } catch {
      // già rilasciato
    }
    sentinelRef.current = null;
    setActive(false);
  }, []);

  useEffect(() => {
    const onVisibility = async () => {
      if (
        document.visibilityState === 'visible' &&
        wantedRef.current &&
        sentinelRef.current === null
      ) {
        try {
          sentinelRef.current = await navigator.wakeLock.request('screen');
          sentinelRef.current.addEventListener('release', () => {
            sentinelRef.current = null;
            setActive(false);
          });
          setActive(true);
        } catch {
          setActive(false);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    return () => {
      sentinelRef.current?.release().catch(() => undefined);
    };
  }, []);

  return { supported, active, request, release };
}
