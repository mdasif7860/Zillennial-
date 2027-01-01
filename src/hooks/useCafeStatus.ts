import { useEffect, useState } from 'react';

export interface CafeStatus {
  isOpen: boolean;
  label: string;
  shortLabel: string;
}

const IST_OFFSET_MS = 330 * 60 * 1000; // UTC + 5:30 (Asia/Kolkata, no DST)
const OPEN_MINUTES = 10 * 60; // 10:00 AM
const CLOSE_MINUTES = 22 * 60; // 10:00 PM

// Offset between real server UTC time and the visitor's device clock (handles wrong device clocks/timezones)
let serverOffsetMs = 0;
let lastSyncAt = 0;
let syncInFlight: Promise<boolean> | null = null;

async function syncServerClock(): Promise<boolean> {
  // Throttle to avoid redundant requests across multiple components using this hook
  if (Date.now() - lastSyncAt < 30_000) return false;
  if (syncInFlight) return syncInFlight;

  syncInFlight = (async () => {
    try {
      const before = Date.now();
      const res = await fetch(`/?_t=${before}`, {
        method: 'HEAD',
        cache: 'no-store',
      });
      const dateHeader = res.headers.get('date');
      if (!dateHeader) return false;

      const parsedMs = Date.parse(dateHeader);
      if (!Number.isFinite(parsedMs)) return false;

      const ageSec = Number(res.headers.get('age') || 0);
      const after = Date.now();
      const approxNow = (before + after) / 2;
      const serverUtcMs = parsedMs + (Number.isFinite(ageSec) ? ageSec * 1000 : 0);

      serverOffsetMs = serverUtcMs - approxNow;
      lastSyncAt = after;
      return true;
    } catch {
      return false;
    } finally {
      syncInFlight = null;
    }
  })();

  return syncInFlight;
}

export function getCafeStatus(): CafeStatus {
  // Exact UTC+5:30 India time synced with server clock when available
  const ist = new Date(Date.now() + serverOffsetMs + IST_OFFSET_MS);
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
    let alive = true;

    const applyStatus = () => {
      if (!alive) return;
      setStatus((prev) => {
        const next = getCafeStatus();
        return prev.isOpen === next.isOpen && prev.label === next.label ? prev : next;
      });
    };

    const refresh = () => {
      applyStatus();
      void syncServerClock().then((updated) => {
        if (updated) applyStatus();
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh();
    };

    refresh();
    const id = window.setInterval(refresh, 30_000);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);

    return () => {
      alive = false;
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);

  return status;
}
