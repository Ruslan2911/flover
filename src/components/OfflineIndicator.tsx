import {WifiOff} from 'lucide-react';
import React from 'react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-xl border border-[#D9C7A3] bg-[#FBF6EB] px-3.5 py-2 text-xs font-medium text-[#6B4E12] shadow-sm md:bottom-6"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
      <span>Офлайн-режим — дані зберігаються локально</span>
    </div>
  );
};
