import { useEffect, useState } from 'react';

export interface CafeStatus {
  isOpen: boolean;
  label: string;
  shortLabel: string;
}

const IST_OFFSET_MS = 330 * 60 * 1000; // UTC + 5:30 (Asia/Kolkata, no DST)
const OPEN_MINUTES = 10 * 60; // 10:00 AM
const CLOSE_MINUTES = 22 * 60; // 10:00 PM

export function getCafeStatus(): CafeStatus {
  // Exact UTC+5:30 calculation — avoids browser/locale Intl.DateTimeFormat quirks
  const ist = new Date(Date.now() + IST_OFFSET_MS);
  const minutesSinceMidnight = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const isOpen =
    minutesSinceMidnight >= OPEN_MINUTES && minutesSinceMidnight < CLOSE_MINUTES;

  return isOpen
    ? {
        isOpen: true,
        label: 'Open now · till 10 PM',
        shortLabel: 'Open now',
      }
    : {
        isOpen: false,
        label: 'Closed now · opens 10 AM',
        shortLabel: 'Closed now',
      };
}

export function useCafeStatus(): CafeStatus {
  const [status, setStatus] = useState<CafeStatus>(getCafeStatus);

  useEffect(() => {
    const sync = () => {
      setStatus((prev) => {
        const next = getCafeStatus();
        return prev.isOpen === next.isOpen ? prev : next;
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };

    sync();
    const id = window.setInterval(sync, 30_000);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', sync);
    window.addEventListener('pageshow', sync);

    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);

  return status;
}
