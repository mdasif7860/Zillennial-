import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-[60] flex items-center gap-2 rounded-full border border-[#E0B583]/45 bg-[#28130B]/95 px-3.5 py-2 text-[11px] font-medium text-[#F6EFE4] shadow-xl backdrop-blur-sm"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#E0B583]" aria-hidden="true" />
      <span>Offline — viewing saved menu</span>
    </div>
  );
}
