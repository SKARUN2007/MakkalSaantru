import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, ChevronRight, Info, Edit3, CheckCircle2, X } from 'lucide-react';

interface PriorityCardProps {
  priorityScore: number;
  priorityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT_REVIEW' | string;
  reasons?: string[] | string;
  evidenceConfidence?: number;
  isManualOverride?: boolean;
  overrideReason?: string;
  onOpenOverrideModal?: () => void;
  showOverrideButton?: boolean;
}

export const PriorityCard: React.FC<PriorityCardProps> = ({
  priorityScore,
  priorityLevel,
  reasons,
  evidenceConfidence = 88,
  isManualOverride,
  overrideReason,
  onOpenOverrideModal,
  showOverrideButton = false,
}) => {
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);

  let parsedReasons: string[] = [];
  if (Array.isArray(reasons)) {
    parsedReasons = reasons;
  } else if (typeof reasons === 'string') {
    try {
      parsedReasons = JSON.parse(reasons);
    } catch {
      parsedReasons = [reasons];
    }
  }

  if (parsedReasons.length === 0) {
    parsedReasons = [
      'Independent citizen report registered',
      'Location & category validated',
      'Operational response queue prioritized',
    ];
  }

  let levelLabel = 'LOW';
  let accentColor = '#0B7A4B';
  let badgeClass = 'badge badge-consistent';

  if (priorityLevel === 'URGENT_REVIEW' || priorityScore >= 80) {
    levelLabel = 'URGENT REVIEW';
    accentColor = '#DC2626';
    badgeClass = 'badge badge-mismatch';
  } else if (priorityLevel === 'HIGH' || priorityScore >= 55) {
    levelLabel = 'HIGH';
    accentColor = '#D97706';
    badgeClass = 'badge badge-review';
  } else if (priorityLevel === 'MEDIUM' || priorityScore >= 30) {
    levelLabel = 'MEDIUM';
    accentColor = '#0F3D8A';
    badgeClass = 'badge badge-review';
  }

  const confidencePct = evidenceConfidence <= 1 ? Math.round(evidenceConfidence * 100) : Math.round(evidenceConfidence);

  return (
    <div className="civic-card" style={{ marginBottom: '1.25rem', borderLeft: `3px solid ${accentColor}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <AlertTriangle size={16} color={accentColor} />
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Action Priority Score
          </span>
        </div>
        <span className={badgeClass}>{levelLabel}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', marginBottom: '0.55rem' }}>
        <span className="font-display" style={{ fontSize: '2.25rem', fontWeight: 700, lineHeight: 1 }}>
          {Math.round(priorityScore)}
        </span>
        <span className="font-mono" style={{ fontSize: '0.95rem', color: 'var(--text-subtle)' }}>/ 100</span>
      </div>

      <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden', marginBottom: '0.95rem' }}>
        <div style={{ width: `${Math.min(100, Math.round(priorityScore))}%`, height: '100%', background: accentColor, borderRadius: '999px' }} />
      </div>

      {isManualOverride && (
        <div style={{ background: 'var(--color-amber-light)', border: '1px solid var(--color-amber-border)', color: 'var(--color-amber)', padding: '0.45rem 0.7rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.8rem' }}>
          Manual Override Active: {overrideReason || 'Adjusted by Inspector'}
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        <ul style={{ paddingLeft: '1.1rem', fontSize: '0.83rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {parsedReasons.slice(0, 4).map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span className="badge badge-consistent">
          <ShieldCheck size={13} /> Confidence: {confidencePct}%
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {showOverrideButton && onOpenOverrideModal && (
            <button type="button" onClick={onOpenOverrideModal} className="btn-outline" style={{ fontSize: '0.76rem', padding: '0.32rem 0.65rem' }}>
              <Edit3 size={13} /> Override
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowBreakdownModal(true)}
            style={{ color: 'var(--brand-primary)', fontSize: '0.78rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}
          >
            Breakdown <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {showBreakdownModal && (
        <div
          onClick={() => setShowBreakdownModal(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(6, 10, 20, 0.65)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: 'var(--bg-elevated)', color: 'var(--text-main)', width: '100%', maxWidth: '500px', borderRadius: '18px', padding: '1.65rem', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow-lg)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Info size={18} style={{ color: 'var(--brand-primary)' }} /> Priority Breakdown
              </h3>
              <button type="button" onClick={() => setShowBreakdownModal(false)} style={{ color: 'var(--text-subtle)' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ background: 'var(--bg-subtle)', padding: '0.9rem 1rem', borderRadius: '12px', marginBottom: '1.15rem', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Priority Score</span>
                <strong className="font-mono" style={{ color: accentColor }}>{Math.round(priorityScore)}/100 ({levelLabel})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Evidence Confidence</span>
                <strong className="font-mono" style={{ color: 'var(--color-green)' }}>{confidencePct}%</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1.25rem' }}>
              {parsedReasons.map((reason, idx) => (
                <div key={idx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', padding: '0.6rem 0.8rem', borderRadius: '8px', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={15} style={{ color: 'var(--brand-primary)', flexShrink: 0 }} />
                  <span>{reason}</span>
                </div>
              ))}
            </div>

            <button type="button" onClick={() => setShowBreakdownModal(false)} className="btn-primary w-100">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
