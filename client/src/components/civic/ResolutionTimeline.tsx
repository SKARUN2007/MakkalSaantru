import React from 'react';
import { CheckCircle2, Clock, RefreshCw } from 'lucide-react';

interface TimelineStep {
  title: string;
  description: string;
  timestamp?: string | Date | null;
  status: 'completed' | 'current' | 'pending' | 'reopened';
}

interface ResolutionTimelineProps {
  report?: any;
  reportCode?: string;
  createdAt?: string | Date;
  status?: string;
  actionStartedAt?: string | Date | null;
  afterCapturedAt?: string | Date | null;
  resolvedAt?: string | Date | null;
  reopenedAt?: string | Date | null;
  priorityLevel?: string;
  priorityScore?: number;
}

export const ResolutionTimeline: React.FC<ResolutionTimelineProps> = ({
  report,
  reportCode,
  createdAt,
  status,
  actionStartedAt,
  afterCapturedAt,
  resolvedAt,
  reopenedAt,
  priorityLevel,
  priorityScore,
}) => {
  const rCode = reportCode || report?.reportCode || report?.id || 'MS-CIV-2026';
  const cDate = createdAt || report?.createdAt || new Date();
  const st = status || report?.status || 'REPORTED';
  const actDate = actionStartedAt || report?.actionStartedAt;
  const aftDate = afterCapturedAt || report?.afterEvidenceSubmittedAt;
  const resDate = resolvedAt || report?.humanVerifiedAt;
  const reopDate = reopenedAt || report?.reopenedAt;
  const pLevel = priorityLevel || report?.priorityLevel || 'HIGH';
  const pScore = priorityScore ?? report?.actionPriorityScore ?? 75;

  const steps: TimelineStep[] = [
    {
      title: 'Issue Reported',
      description: `Report ${rCode} submitted with geotagged evidence`,
      timestamp: cDate,
      status: 'completed',
    },
    {
      title: 'Classified & Prioritized',
      description: `Action Priority: ${Math.round(pScore)}/100 (${pLevel})`,
      timestamp: cDate,
      status: 'completed',
    },
    {
      title: 'Authority Routed',
      description: 'Assigned to responsible department queue',
      timestamp: cDate,
      status: 'completed',
    },
    {
      title: 'Action Started',
      description: actDate ? 'Department initiated corrective work' : 'Awaiting field action start',
      timestamp: actDate,
      status: actDate ? 'completed' : st === 'ACTION_IN_PROGRESS' ? 'current' : 'pending',
    },
    {
      title: 'After Evidence Uploaded',
      description: aftDate ? 'Resolution photo sealed with SHA-256 hash' : 'Awaiting after-action photo',
      timestamp: aftDate,
      status: aftDate ? 'completed' : st === 'AWAITING_AFTER_EVIDENCE' ? 'current' : 'pending',
    },
    {
      title: 'Human Re-Verification',
      description: resDate || reopDate ? 'Inspector audit completed' : 'Awaiting inspector review',
      timestamp: resDate || reopDate || aftDate,
      status: st === 'RESOLVED' || st === 'REOPENED' ? 'completed' : st === 'AWAITING_REVERIFICATION' ? 'current' : 'pending',
    },
    {
      title: st === 'REOPENED' ? 'Case Reopened' : 'Resolution Confirmed',
      description: st === 'RESOLVED' ? 'Verified resolved with before/after proof' : st === 'REOPENED' ? 'Returned for secondary remediation' : 'Pending final sign-off',
      timestamp: resDate || reopDate,
      status: st === 'RESOLVED' ? 'completed' : st === 'REOPENED' ? 'reopened' : 'pending',
    },
  ];

  return (
    <div className="civic-card" style={{ marginBottom: '1.5rem' }}>
      <h4 style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
        <Clock size={17} style={{ color: 'var(--brand-primary)' }} />
        <span>Resolution Timeline</span>
        <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 500 }}>({rCode})</span>
      </h4>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          let icon = <CheckCircle2 size={16} color="#0B7A4B" />;
          let bg = 'var(--color-green-light)';
          if (step.status === 'reopened') {
            icon = <RefreshCw size={16} color="#DC2626" />;
            bg = 'var(--color-red-light)';
          } else if (step.status === 'current') {
            icon = <Clock size={16} style={{ color: 'var(--brand-primary)' }} />;
            bg = 'var(--brand-primary-soft)';
          } else if (step.status === 'pending') {
            icon = <Clock size={16} style={{ color: 'var(--text-subtle)' }} />;
            bg = 'var(--bg-card-secondary)';
          }

          return (
            <div key={idx} style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {icon}
                </div>
                {!isLast && <div style={{ width: '1px', flex: 1, minHeight: '22px', background: 'var(--border-subtle)', marginTop: '4px' }} />}
              </div>

              <div style={{ flex: 1, paddingBottom: isLast ? 0 : '0.4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: step.status === 'pending' ? 'var(--text-muted)' : 'var(--text-main)' }}>
                    {step.title}
                  </span>
                  {step.timestamp && (
                    <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-subtle)' }}>
                      {new Date(step.timestamp).toLocaleString()}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
