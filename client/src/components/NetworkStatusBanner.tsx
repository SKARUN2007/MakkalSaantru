import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { getAllPendingEvidence, getAllPendingCivicReports } from '../services/db';
import { synchronizeAllOfflineItems } from '../services/syncEngine';

export const NetworkStatusBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  useEffect(() => {
    checkPendingQueue();
    const handleOnline = () => {
      setIsOnline(true);
      checkPendingQueue();
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncMessage(null);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const checkPendingQueue = async () => {
    try {
      const items = await getAllPendingEvidence();
      const pendingEv = items.filter((i) => i.syncStatus === 'PENDING_SYNC' || i.syncStatus === 'SYNC_FAILED');
      const civicItems = await getAllPendingCivicReports();
      const pendingCivic = civicItems.filter((i) => i.syncStatus === 'CIVIC_REPORT_PENDING_SYNC' || i.syncStatus === 'SYNC_FAILED');
      setPendingCount(pendingEv.length + pendingCivic.length);
    } catch {
      // ignore IndexedDB errors
    }
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    setSyncMessage('Synchronizing offline queue...');
    try {
      const res = await synchronizeAllOfflineItems();
      if (res.synced > 0) {
        setSyncMessage(`Synced ${res.synced} offline item(s) cleanly.`);
      } else if (res.failed > 0) {
        setSyncMessage(`Sync issue: ${res.errors[0] || 'Check sign-in or connectivity.'}`);
      } else {
        setSyncMessage('All offline records are up to date.');
      }
      await checkPendingQueue();
    } catch (err: any) {
      setSyncMessage(`Sync error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  if (isOnline && pendingCount === 0 && !syncMessage) {
    return null;
  }

  const bg = !isOnline ? 'var(--color-red-light)' : pendingCount > 0 ? 'var(--color-amber-light)' : 'var(--color-green-light)';
  const border = !isOnline ? 'var(--color-red-border)' : pendingCount > 0 ? 'var(--color-amber-border)' : 'var(--color-green-border)';
  const color = !isOnline ? 'var(--color-red)' : pendingCount > 0 ? 'var(--color-amber)' : 'var(--color-green)';

  return (
    <div style={{ background: bg, borderBottom: `1px solid ${border}`, color, padding: '0.55rem 0', fontSize: '0.82rem', fontWeight: 600 }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {!isOnline ? (
            <>
              <WifiOff size={15} />
              <span><strong>Offline Mode:</strong> Your submissions are saved on this device and will upload automatically once you are back online.</span>
            </>
          ) : pendingCount > 0 ? (
            <>
              <Wifi size={15} />
              <span><strong>Online:</strong> {pendingCount} offline item(s) queued for server sync.</span>
            </>
          ) : (
            <>
              <CheckCircle2 size={15} />
              <span>{syncMessage}</span>
            </>
          )}
        </div>

        {isOnline && pendingCount > 0 && (
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing}
            className="btn-primary"
            style={{ padding: '0.32rem 0.8rem', fontSize: '0.76rem' }}
          >
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
            <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
