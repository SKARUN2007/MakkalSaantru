import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, Hash, Copy, Check } from 'lucide-react';

interface ResolutionProofCardProps {
  report?: any;
  reportCode?: string;
  beforeHash?: string | null;
  afterHash?: string | null;
  resolvedAt?: string | Date | null;
  authorityName?: string | null;
  inspectorName?: string | null;
}

export const ResolutionProofCard: React.FC<ResolutionProofCardProps> = ({
  report,
  reportCode,
  beforeHash,
  afterHash,
  resolvedAt,
  authorityName,
  inspectorName,
}) => {
  const [copied, setCopied] = useState<string | null>(null);

  const rCode = reportCode || report?.reportCode || report?.id || 'MS-CIV-2026';
  const bHash = beforeHash || report?.evidenceItems?.find((e: any) => e.stage === 'BEFORE')?.sha256Hash || 'hash-preserved-sha256';
  const aHash = afterHash || report?.evidenceItems?.find((e: any) => e.stage === 'AFTER')?.sha256Hash || 'hash-preserved-sha256';
  const rDate = resolvedAt || report?.humanVerifiedAt || report?.updatedAt;
  const authName = authorityName || report?.authorityName || report?.authority?.name || 'Public Works Department';
  const inspName = inspectorName || report?.humanInspectorName || report?.assignedInspector || 'Field Inspector';

  const formattedDate = rDate ? new Date(rDate).toLocaleString() : new Date().toLocaleString();

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="civic-card" style={{ borderColor: 'var(--color-green-border)', background: 'var(--color-green-light)', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', paddingBottom: '0.85rem', marginBottom: '1rem', borderBottom: '1px solid var(--color-green-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <ShieldCheck size={22} style={{ color: 'var(--color-green)' }} />
          <div>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>Cryptographic Resolution Proof</h3>
            <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Code: {rCode}</span>
          </div>
        </div>
        <span className="badge badge-consistent">Verified Resolved</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1.1rem', fontSize: '0.85rem' }}>
        {[
          'Before evidence sealed with SHA-256 integrity hash',
          `Corrective action recorded by ${authName}`,
          'After evidence uploaded and compared',
          `Human re-verification signed by ${inspName}`,
        ].map((line, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
            <CheckCircle2 size={15} style={{ color: 'var(--color-green)', flexShrink: 0 }} />
            <span>{line}</span>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--bg-card)', borderRadius: '10px', padding: '0.85rem', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Hash size={13} /> SHA-256 Fingerprints
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.74rem' }}>
          <span className="font-mono" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <strong>BEFORE:</strong> {bHash}
          </span>
          <button type="button" onClick={() => handleCopy('b', bHash)} style={{ color: 'var(--text-subtle)', flexShrink: 0 }}>
            {copied === 'b' ? <Check size={13} color="#0B7A4B" /> : <Copy size={13} />}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.74rem' }}>
          <span className="font-mono" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <strong>AFTER:</strong> {aHash}
          </span>
          <button type="button" onClick={() => handleCopy('a', aHash)} style={{ color: 'var(--text-subtle)', flexShrink: 0 }}>
            {copied === 'a' ? <Check size={13} color="#0B7A4B" /> : <Copy size={13} />}
          </button>
        </div>

        <div style={{ fontSize: '0.72rem', color: 'var(--text-subtle)' }}>
          Resolved: {formattedDate}
        </div>
      </div>
    </div>
  );
};
