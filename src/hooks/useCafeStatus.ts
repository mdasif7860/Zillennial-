import { useEffect, useState } from 'react';

export interface CafeStatus {
  isOpen: boolean;
  label: string;
  shortLabel: string;
}

const IST_HOUR_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  hour12: false,
});

export function getCafeStatus(): CafeStatus {
  const hourStr = IST_HOUR_FORMATTER.format(new Date());
  const hour = Number(hourStr) % 24;
  const isOpen = hour >= 10 && hour < 22;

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
    const id = window.setInterval(() => {
      setStatus((prev) => {
        const next = getCafeStatus();
        return prev.isOpen === next.isOpen ? prev : next;
      });
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return status;
}
