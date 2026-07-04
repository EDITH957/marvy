'use client';

import { useEffect } from 'react';
import { useOnlineStatus } from '@/lib/hooks/use-online-status';
import { useSyncStore } from '@/lib/store/sync-store';
import { Wifi, WifiOff, RefreshCw, CloudOff } from 'lucide-react';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  const { isSyncing, pendingCount, processSyncQueue, setOnlineStatus, getPendingCount } = useSyncStore();

  useEffect(() => {
    setOnlineStatus(isOnline);
    if (isOnline) getPendingCount();
  }, [isOnline, setOnlineStatus, getPendingCount]);

  if (isOnline && pendingCount === 0) return null;

  return (
    <div className={`sticky top-0 z-40 px-4 py-2 text-center text-sm font-medium transition-all ${
      isOnline
        ? 'bg-amber-50 text-amber-700 border-b border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900'
        : 'bg-red-50 text-red-700 border-b border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-900'
    }`}>
      <div className="flex items-center justify-center gap-2">
        {isOnline ? (
          <>
            <Wifi className="h-4 w-4 text-amber-500" />
            <span>{pendingCount > 0 ? `${pendingCount} item${pendingCount !== 1 ? 's' : ''} waiting to sync` : 'All data synced'}</span>
            <button
              onClick={() => processSyncQueue()}
              disabled={isSyncing}
              className="inline-flex items-center gap-1 rounded-md bg-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800 hover:bg-amber-300 dark:bg-amber-800 dark:text-amber-200 dark:hover:bg-amber-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Syncing...' : 'Sync Now'}
            </button>
          </>
        ) : (
          <>
            <CloudOff className="h-4 w-4 text-red-500" />
            <span>You are offline. Data will sync automatically when connection is restored.</span>
          </>
        )}
      </div>
    </div>
  );
}
