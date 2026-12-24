import React, { useState } from 'react';
import { CheckCircle2, XCircle, PlusCircle, Building2, Layers, X } from 'lucide-react';
import { CaseDomainAssignmentUI, authorityDomainAction } from '../../services/crossDomainService';

interface CrossDomainIntelligenceCardProps {
  reportId: string;
  assignments: CaseDomainAssignmentUI[];
  userRole?: 'CITIZEN' | 'INSPECTOR' | 'ADMIN';
  onActionComplete?: () => void;
}

export const CrossDomainIntelligenceCard: React.FC<CrossDomainIntelligenceCardProps> = ({
  reportId,
  assignments,
  userRole = 'CITIZEN',
  onActionComplete,
}) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalAction, setModalAction] = useState<'CONFIRM' | 'REJECT' | 'ADD'>('CONFIRM');
  const [targetDomain, setTargetDomain] = useState<string>('ROAD');
  const [reasonInput, setReasonInput] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const primaryAssignment = assignments.find((a) => a.relationshipRole === 'PRIMARY') || assignments[0];
  const relatedAssignments = assignments.filter((a) => a.id !== primaryAssignment?.id);

  const handleOpenModal = (action: 'CONFIRM' | 'REJECT' | 'ADD', domain: string) => {
    setModalAction(action);
    setTargetDomain(domain);
    setReasonInput(action === 'CONFIRM' ? 'Confirmed via field inspection.' : '');
    setErrorMsg(null);
    setShowModal(true);
  };

  const handleExecuteAction = async () => {
    if (!reasonInput || reasonInput.trim().length < 5) {
      setErrorMsg('Please provide a reason (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      await authorityDomainAction(reportId, modalAction, targetDomain, reasonInput);
      setShowModal(false);
      setReasonInput('');
      if (onActionComplete) onActionComplete();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update domain routing decision.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="civic-card" style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.15rem', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Layers size={19} style={{ color: 'var(--brand-primary)' }} />
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Cross-Department Intelligence
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>
              Multi-Domain Routing & Dependencies
            </h3>
          </div>
        </div>

        <span className="badge badge-review">Coordinated Review</span>
      </div>

      <div className="grid-2" style={{ gap: '0.9rem', marginBottom: '1rem' }}>
        {primaryAssignment && (
          <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-strong)', padding: '1rem', borderRadius: '12px' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
              Primary Domain
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>
              {primaryAssignment.domainLabel || primaryAssignment.domain}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Building2 size={14} style={{ color: 'var(--brand-primary)' }} />
              <span>{primaryAssignment.authorityName || 'Municipal Engineering Unit'}</span>
            </div>
          </div>
        )}

        {relatedAssignments.map((rel) => (
          <div
            key={rel.id}
            style={{
              background: 'var(--bg-subtle)',
              border: `1px solid ${rel.status === 'CONFIRMED' ? 'var(--color-green-border)' : rel.status === 'REJECTED' ? 'var(--color-red-border)' : 'var(--color-amber-border)'}`,
              padding: '1rem',
              borderRadius: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-green)', textTransform: 'uppercase' }}>
                Related Domain
              </span>
              <span className={rel.status === 'CONFIRMED' ? 'badge badge-consistent' : rel.status === 'REJECTED' ? 'badge badge-mismatch' : 'badge badge-review'}>
                {rel.status === 'SUGGESTED' ? 'Awaiting Confirmation' : rel.status}
              </span>
            </div>

            <div style={{ fontSize: '1.02rem', fontWeight: 700 }}>
              {rel.domainLabel || rel.domain}
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Building2 size={14} />
              <span>{rel.authorityName || 'Related Engineering Unit'}</span>
            </div>

            {rel.reason && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.55rem 0 0.7rem', background: 'var(--bg-card)', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                {rel.reason}
              </p>
            )}

            {(userRole === 'INSPECTOR' || userRole === 'ADMIN') && (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                {rel.status !== 'CONFIRMED' && (
                  <button
                    type="button"
                    onClick={() => handleOpenModal('CONFIRM', rel.domain)}
                    className="btn-primary"
                    style={{ flex: 1, background: '#0B7A4B', color: '#FFFFFF', padding: '0.42rem 0.65rem', fontSize: '0.76rem' }}
                  >
                    <CheckCircle2 size={13} /> Confirm
                  </button>
                )}
                {rel.status !== 'REJECTED' && (
                  <button
                    type="button"
                    onClick={() => handleOpenModal('REJECT', rel.domain)}
                    className="btn-outline"
                    style={{ flex: 1, borderColor: 'var(--color-red)', color: 'var(--color-red)', padding: '0.42rem 0.65rem', fontSize: '0.76rem' }}
                  >
                    <XCircle size={13} /> Reject
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {(userRole === 'INSPECTOR' || userRole === 'ADMIN') && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={() => handleOpenModal('ADD', 'ROAD')}
            className="btn-outline"
            style={{ fontSize: '0.78rem', padding: '0.42rem 0.85rem' }}
          >
            <PlusCircle size={14} /> Add Related Domain
          </button>
        </div>
      )}

      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(6, 10, 20, 0.65)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '1rem' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: 'var(--bg-elevated)', color: 'var(--text-main)', borderRadius: '18px', maxWidth: '480px', width: '100%', padding: '1.65rem', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow-lg)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                {modalAction === 'CONFIRM' ? 'Confirm Related Domain' : modalAction === 'REJECT' ? 'Reject Domain Suggestion' : 'Add Service Domain'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} style={{ color: 'var(--text-subtle)' }}>
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
              Document your field inspection rationale to update multi-domain routing.
            </p>

            {modalAction === 'ADD' && (
              <div style={{ marginBottom: '0.9rem' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>Domain</label>
                <select
                  value={targetDomain}
                  onChange={(e) => setTargetDomain(e.target.value)}
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-card)', color: 'var(--text-main)' }}
                >
                  <option value="ROAD">Road Infrastructure</option>
                  <option value="WATER_SUPPLY">Water Supply</option>
                  <option value="DRAINAGE">Drainage System</option>
                  <option value="SANITATION">Sanitation & Waste</option>
                  <option value="STREETLIGHT">Street Lighting</option>
                  <option value="SEWAGE">Sewage Infrastructure</option>
                  <option value="PUBLIC_BUILDING">Public Building</option>
                </select>
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>Inspector Observations</label>
              <textarea
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                placeholder="Enter concise field inspection notes..."
                style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-card)', color: 'var(--text-main)', minHeight: '84px', fontSize: '0.86rem' }}
              />
            </div>

            {errorMsg && (
              <div style={{ background: 'var(--color-red-light)', border: '1px solid var(--color-red-border)', color: 'var(--color-red)', padding: '0.6rem 0.8rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.9rem' }}>
                {errorMsg}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowModal(false)} className="btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}>
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleExecuteAction}
                className="btn-primary"
                style={{ background: modalAction === 'REJECT' ? '#DC2626' : '#0B7A4B', color: '#FFFFFF', padding: '0.5rem 1rem', fontSize: '0.82rem' }}
              >
                {submitting ? 'Saving...' : 'Submit Decision'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
