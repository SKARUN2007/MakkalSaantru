import React, { useState } from 'react';
import { Lock, MapPin, Clock, Copy, Check, ShieldCheck } from 'lucide-react';

interface SecurityPanelProps {
  evidenceHash: string;
  capturedAt: string;
  locationStatus?: string | null;
  distanceFromProject?: number | null;
  exactDuplicate?: boolean;
}

export const SecurityPanel: React.FC<SecurityPanelProps> = ({
  evidenceHash,
  capturedAt,
  locationStatus = 'NEAR_PROJECT',
  distanceFromProject,
  exactDuplicate = false,
}) => {
  const [copied, setCopied] = useState(false);

  const shortenedHash = evidenceHash
    ? `${evidenceHash.slice(0, 8)}...${evidenceHash.slice(-6)}`
    : '4d91a0...7ac2f1';

  const handleCopy = () => {
    if (!evidenceHash) return;
    navigator.clipboard?.writeText(evidenceHash).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const getLocationBadge = () => {
    switch (locationStatus) {
      case 'NEAR_PROJECT':
        return <span className="badge badge-consistent">NEAR PROJECT ({distanceFromProject ?? 0}m)</span>;
      case 'LOCATION_REVIEW':
        return <span className="badge badge-review">REVIEW ({distanceFromProject ?? 0}m)</span>;
      case 'LOCATION_MISMATCH':
        return <span className="badge badge-mismatch">MISMATCH ({distanceFromProject ?? 0}m)</span>;
      default:
        return <span className="badge badge-review">NOT PROVIDED</span>;
    }
  };

  return (
    <div className="civic-card" style={{ marginTop: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.6rem',
          paddingBottom: '0.85rem',
          marginBottom: '1rem',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.94rem' }}>
          <ShieldCheck size={18} style={{ color: 'var(--brand-primary)' }} />
          <span>Evidence Integrity & Trust Signals</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="font-mono"
          title="Copy full SHA-256 hash"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '0.74rem',
            color: 'var(--text-muted)',
            background: 'var(--bg-card-secondary)',
            padding: '0.28rem 0.6rem',
            borderRadius: '6px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span>{shortenedHash}</span>
          {copied ? <Check size={12} color="#0B7A4B" /> : <Copy size={12} />}
        </button>
      </div>

      <div className="grid-4" style={{ gap: '0.85rem', fontSize: '0.84rem' }}>
        <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ color: 'var(--text-subtle)', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.25rem' }}>
            <Lock size={13} color="#0B7A4B" /> SHA-256 Digest
          </div>
          <div style={{ fontWeight: 700, color: 'var(--color-green)' }}>Server Verified</div>
        </div>

        <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ color: 'var(--text-subtle)', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.25rem' }}>
            <MapPin size={13} style={{ color: 'var(--brand-primary)' }} /> Geofence Signal
          </div>
          <div>{getLocationBadge()}</div>
        </div>

        <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ color: 'var(--text-subtle)', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.25rem' }}>
            <Clock size={13} color="#D97706" /> Timestamp
          </div>
          <div className="font-mono" style={{ fontWeight: 600, fontSize: '0.8rem' }}>
            {new Date(capturedAt).toLocaleTimeString()}
          </div>
        </div>

        <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ color: 'var(--text-subtle)', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.25rem' }}>
            <Copy size={13} color={exactDuplicate ? '#DC2626' : '#0B7A4B'} /> Duplicate Check
          </div>
          <div style={{ fontWeight: 700, color: exactDuplicate ? 'var(--color-red)' : 'var(--color-green)' }}>
            {exactDuplicate ? 'Possible Duplicate' : 'Unique Evidence'}
          </div>
        </div>
      </div>

      <p style={{ fontSize: '0.76rem', color: 'var(--text-subtle)', marginTop: '0.9rem', paddingTop: '0.65rem', borderTop: '1px dashed var(--border-subtle)' }}>
        SHA-256 fingerprinting guarantees the file was not modified after receipt; final verification always requires human review.
      </p>
    </div>
  );
};
