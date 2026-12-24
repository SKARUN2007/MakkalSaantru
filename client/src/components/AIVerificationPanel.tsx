import React, { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  RefreshCw,
  UserCheck,
  Info,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

export interface VerificationData {
  id: string;
  projectId: string;
  analysisVersion: string;
  provider: string;
  modelName?: string;
  analysisTimestamp: string;
  priorityScore: number;
  confidenceScore: number;
  result: 'CONSISTENT' | 'REVIEW' | 'POTENTIAL_MISMATCH';
  humanStatus: 'AI_PENDING' | 'AI_ANALYZED' | 'HUMAN_REVIEW_PENDING' | 'HUMAN_CONFIRMED' | 'HUMAN_REJECTED' | 'RESOLVED';
  signals: {
    locationSignal: string;
    integritySignal: string;
    duplicateSignal: string;
    citizenProgressSignal: string;
    corroborationSignal: string;
  };
  corroboration: {
    submissionCount: number;
    independentCitizenCount: number;
    similarAnswerCount: number;
    consistentAnswerCount: number;
    unsureAnswerCount: number;
    conflictingAnswerCount: number;
    exactDuplicateCount: number;
    locationVerifiedCount: number;
  };
  whyFlagged: string[];
  explanation?: string[];
  recommendation: string;
  aiVisionUsed: boolean;
  aiNotice?: string;
}

interface AIVerificationPanelProps {
  projectId: string;
  verification: VerificationData | null;
  onAnalysisUpdated?: (updated: VerificationData) => void;
}

export const AIVerificationPanel: React.FC<AIVerificationPanelProps> = ({
  projectId,
  verification: initialVerification,
  onAnalysisUpdated,
}) => {
  const { showToast } = useToast();
  const [verification, setVerification] = useState<VerificationData | null>(initialVerification);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [updatingHumanStatus, setUpdatingHumanStatus] = useState<boolean>(false);
  const [inspectorNotes, setInspectorNotes] = useState<string>('');

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    try {
      const token = localStorage.getItem('makkalsaantru_token') || '';
      const response = await fetch(`/api/verifications/project/${projectId}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to run AI verification analysis.');
      }

      setVerification(data.verification);
      if (onAnalysisUpdated) onAnalysisUpdated(data.verification);
      showToast('AI verification analysis updated.', 'success');
    } catch (err: any) {
      showToast(`Analysis error: ${err.message}`, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleHumanReviewAction = async (newStatus: 'HUMAN_CONFIRMED' | 'HUMAN_REJECTED') => {
    if (!verification) return;
    setUpdatingHumanStatus(true);
    try {
      const token = localStorage.getItem('makkalsaantru_token') || '';
      const response = await fetch(`/api/verifications/${verification.id}/human-review`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          humanStatus: newStatus,
          inspectorNotes,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update human review status.');
      }

      setVerification(data.verification);
      if (onAnalysisUpdated) onAnalysisUpdated(data.verification);
      setInspectorNotes('');
      showToast(`Inspector decision recorded: ${newStatus.replace(/_/g, ' ')}`, 'success');
    } catch (err: any) {
      showToast(`Status update error: ${err.message}`, 'error');
    } finally {
      setUpdatingHumanStatus(false);
    }
  };

  const getResultBadge = (result?: string) => {
    switch (result) {
      case 'CONSISTENT':
        return <span className="badge badge-consistent">CONSISTENT</span>;
      case 'REVIEW':
        return <span className="badge badge-review">REVIEW</span>;
      case 'POTENTIAL_MISMATCH':
        return <span className="badge badge-mismatch">POTENTIAL MISMATCH</span>;
      default:
        return <span className="badge badge-review">AI PENDING</span>;
    }
  };

  const totalSubs = verification?.corroboration?.submissionCount ?? 0;

  return (
    <div style={{ marginBottom: '2rem', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border-subtle)', background: 'var(--bg-card)' }}>
      {/* Clean Dark Architectural Header */}
      <div
        style={{
          background: '#060D1F',
          color: '#FFFFFF',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#38BDF8', marginBottom: '0.25rem' }}>
            <Sparkles size={14} /> AI-Assisted Verification Engine
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
            AI Flags — Humans Decide
          </h2>
          <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '0.2rem' }}>
            Advisory pattern analysis prioritizing field inspections for human officials.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunAnalysis}
          disabled={analyzing}
          className="btn-accent"
          style={{ padding: '0.55rem 1rem', fontSize: '0.84rem' }}
        >
          <RefreshCw size={15} className={analyzing ? 'animate-spin' : ''} />
          <span>{analyzing ? 'Analyzing...' : 'Run AI Analysis'}</span>
        </button>
      </div>

      {!verification ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1.5rem', color: 'var(--text-muted)' }}>
          <p style={{ marginBottom: '1rem', fontSize: '0.92rem' }}>No verification analysis recorded yet for this project.</p>
          <button type="button" onClick={handleRunAnalysis} disabled={analyzing} className="btn-primary">
            Run AI Verification Analysis
          </button>
        </div>
      ) : (
        <div style={{ padding: '1.5rem' }}>
          {verification.aiNotice && (
            <div
              style={{
                background: verification.aiVisionUsed ? 'var(--color-green-light)' : 'var(--color-amber-light)',
                border: `1px solid ${verification.aiVisionUsed ? 'var(--color-green-border)' : 'var(--color-amber-border)'}`,
                color: verification.aiVisionUsed ? 'var(--color-green)' : 'var(--color-amber)',
                borderRadius: '10px',
                padding: '0.7rem 0.95rem',
                fontSize: '0.82rem',
                fontWeight: 600,
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <Info size={15} /> {verification.aiNotice}
            </div>
          )}

          {/* Dual Score Gauges + Status */}
          <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
            <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>
                Priority Score
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', marginTop: '0.25rem' }}>
                <span className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: verification.priorityScore >= 60 ? 'var(--color-red)' : verification.priorityScore >= 30 ? 'var(--color-amber)' : 'var(--color-green)' }}>
                  {verification.priorityScore}
                </span>
                <span className="font-mono" style={{ fontSize: '0.85rem', color: 'var(--text-subtle)' }}>/100</span>
              </div>
              <div style={{ height: '5px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden', marginTop: '0.5rem' }}>
                <div style={{ width: `${Math.min(100, verification.priorityScore)}%`, height: '100%', background: verification.priorityScore >= 60 ? '#DC2626' : verification.priorityScore >= 30 ? '#D97706' : '#0B7A4B' }} />
              </div>
            </div>

            <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>
                Evidence Confidence
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', marginTop: '0.25rem' }}>
                <span className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                  {verification.confidenceScore}
                </span>
                <span className="font-mono" style={{ fontSize: '0.85rem', color: 'var(--text-subtle)' }}>/100</span>
              </div>
              <div style={{ height: '5px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden', marginTop: '0.5rem' }}>
                <div style={{ width: `${Math.min(100, verification.confidenceScore)}%`, height: '100%', background: 'var(--brand-primary)' }} />
              </div>
            </div>

            <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.45rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>
                Pattern Result
              </span>
              <div>{getResultBadge(verification.result)}</div>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Human Status: <strong>{verification.humanStatus}</strong>
              </span>
            </div>
          </div>

          {/* Corroboration Breakdown */}
          <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
              Multi-Citizen Corroboration
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.6rem', textAlign: 'center', marginBottom: '0.9rem' }}>
              {[
                { label: 'Submissions', val: totalSubs, color: 'var(--text-main)' },
                { label: 'Unique Citizens', val: verification?.corroboration?.independentCitizenCount ?? 0, color: 'var(--brand-primary)' },
                { label: 'Near GPS', val: verification?.corroboration?.locationVerifiedCount ?? 0, color: 'var(--color-green)' },
                { label: 'Mismatches', val: verification?.corroboration?.similarAnswerCount ?? 0, color: 'var(--color-red)' },
                { label: 'Duplicates', val: verification?.corroboration?.exactDuplicateCount ?? 0, color: 'var(--text-subtle)' },
              ].map((m, i) => (
                <div key={i} style={{ background: 'var(--bg-card)', padding: '0.55rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: m.color }}>{m.val}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{m.label}</div>
                </div>
              ))}
            </div>

            {totalSubs > 0 && (
              <div style={{ height: '8px', background: 'var(--bg-card-secondary)', borderRadius: '999px', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${((verification?.corroboration?.similarAnswerCount ?? 0) / totalSubs) * 100}%`, background: '#DC2626' }} />
                <div style={{ width: `${((verification?.corroboration?.consistentAnswerCount ?? 0) / totalSubs) * 100}%`, background: '#0B7A4B' }} />
                <div style={{ width: `${((verification?.corroboration?.unsureAnswerCount ?? 0) / totalSubs) * 100}%`, background: '#D97706' }} />
                <div style={{ width: `${((verification?.corroboration?.exactDuplicateCount ?? 0) / totalSubs) * 100}%`, background: '#94A3B8' }} />
              </div>
            )}
          </div>

          {/* Explainability Rationale */}
          <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '1.15rem', marginBottom: '1.25rem' }}>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.6rem' }}>Explainability Rationale</h4>
            <ul style={{ paddingLeft: '1.15rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {(verification?.whyFlagged || verification?.explanation || ['Geotagged image evidence analyzed vs reported milestone target.']).map((bullet: string, idx: number) => (
                <li key={idx}>{bullet}</li>
              ))}
            </ul>
            <div style={{ marginTop: '0.85rem', paddingTop: '0.7rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.84rem' }}>
              <strong>Recommendation:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>
                {verification?.recommendation || 'Schedule field inspection to verify ground status.'}
              </span>
            </div>
          </div>

          {/* Human Inspector Controls */}
          <div style={{ background: 'var(--brand-primary-soft)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '1.15rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.9rem', color: 'var(--brand-primary)', marginBottom: '0.4rem' }}>
              <UserCheck size={17} /> Human Inspector Decision Panel
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              Record final human audit verdict after reviewing ground proof.
            </p>

            <input
              type="text"
              value={inspectorNotes}
              onChange={(e) => setInspectorNotes(e.target.value)}
              placeholder="Optional inspector site audit notes..."
              style={{
                width: '100%',
                padding: '0.55rem 0.8rem',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-card)',
                color: 'var(--text-main)',
                fontSize: '0.84rem',
                marginBottom: '0.75rem',
              }}
            />

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleHumanReviewAction('HUMAN_CONFIRMED')}
                disabled={updatingHumanStatus}
                className="btn-primary"
                style={{ background: '#DC2626', color: '#FFFFFF', fontSize: '0.82rem', padding: '0.5rem 0.95rem' }}
              >
                Confirm Mismatch (Prioritize Inspection)
              </button>
              <button
                type="button"
                onClick={() => handleHumanReviewAction('HUMAN_REJECTED')}
                disabled={updatingHumanStatus}
                className="btn-outline"
                style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)', fontSize: '0.82rem', padding: '0.5rem 0.95rem' }}
              >
                Mark Consistent
              </button>
            </div>
          </div>

          {/* Safe AI Footer */}
          <div style={{ fontSize: '0.76rem', color: 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <ShieldCheck size={15} style={{ color: 'var(--brand-primary)' }} />
            <span>Safe AI Guarantees: Advisory only • No facial recognition • Duplicate-discounted • Human-approved • Hash-chained audit log</span>
          </div>
        </div>
      )}
    </div>
  );
};
