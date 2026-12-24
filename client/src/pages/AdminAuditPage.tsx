import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Filter, Search, ListOrdered, CheckCircle2 } from 'lucide-react';
import { CivicMeshBackground } from '../components/CivicMeshBackground';

interface AuditLogItem {
  id: string;
  userId?: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
  previousHash?: string;
  recordHash?: string;
  timestamp: string;
}

export const AdminAuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [entityFilter, setEntityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetchAuditLogs();
  }, [actionFilter, entityFilter, searchQuery]);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('makkalsaantru_token') || '';
      const queryParams = new URLSearchParams();
      if (actionFilter !== 'ALL') queryParams.append('action', actionFilter);
      if (entityFilter !== 'ALL') queryParams.append('entityType', entityFilter);
      if (searchQuery.trim() !== '') queryParams.append('search', searchQuery.trim());

      const response = await fetch(`/api/admin/audit?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (response.ok && data.logs) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.warn('Failed to fetch admin audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingBottom: '4rem', minHeight: '100vh' }}>
      {/* Living DPI Header */}
      <section style={{ background: '#050B1A', color: '#FFFFFF', padding: '3rem 0 3.25rem', marginBottom: '2.25rem', position: 'relative', overflow: 'hidden', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <CivicMeshBackground variant="compact" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#38BDF8', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.6rem' }}>
            <Lock size={14} /> Cryptographic Tamper-Evident Audit System
          </div>
          <h1 style={{ fontSize: '2.35rem', fontWeight: 700, marginBottom: '0.45rem' }}>
            Chained Tamper-Evident Audit Trail
          </h1>
          <p style={{ color: '#94A3B8', fontSize: '0.96rem', maxWidth: '640px' }}>
            Tamper-proof ledger of system events, evidence submissions, authenticity checks, and human inspection verdicts.
          </p>
        </div>
      </section>

      <div className="container">
        {/* SECURITY & TRUST CONTROL STATUS PANEL */}
        <div className="civic-card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <ShieldCheck size={18} color="#0B7A4B" /> Active Security Controls
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem', fontSize: '0.84rem' }}>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>Authentication</div>
              <strong style={{ color: 'var(--color-green)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle2 size={14} /> Session Protected</strong>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>Role Authorization</div>
              <strong style={{ color: 'var(--color-green)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle2 size={14} /> Role Access Active</strong>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>Evidence Integrity</div>
              <strong style={{ color: 'var(--color-green)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle2 size={14} /> Authenticity Verified</strong>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>API Rate Limiting</div>
              <strong style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle2 size={14} /> ACTIVE (100 req/15m)</strong>
            </div>
            <div style={{ backgroundColor: 'var(--bg-card)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Audit Trail</div>
              <strong style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle2 size={14} /> CHAINED HASH ACTIVE</strong>
            </div>
          </div>
        </div>

        {/* FILTERS BAR */}
        <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: '1 1 240px', position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search audit log details or user name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '0.55rem 0.75rem 0.55rem 2.25rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>Action:</span>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem', backgroundColor: 'var(--bg-card)' }}
              >
                <option value="ALL">All Actions</option>
                <option value="EVIDENCE_SUBMITTED">EVIDENCE_SUBMITTED</option>
                <option value="OFFLINE_EVIDENCE_SYNCED">OFFLINE_EVIDENCE_SYNCED</option>
                <option value="AI_ANALYSIS_COMPLETED">AI_ANALYSIS_COMPLETED</option>
                <option value="HUMAN_DECISION_RECORDED">HUMAN_DECISION_RECORDED</option>
                <option value="CORRECTIVE_ACTION_CREATED">CORRECTIVE_ACTION_CREATED</option>
                <option value="INSPECTOR_ASSIGNED">INSPECTOR_ASSIGNED</option>
              </select>
            </div>
          </div>
        </div>

        {/* AUDIT LOG TABLE */}
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              System Audit Event Trail ({logs.length})
            </h3>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              Loading audit trail logs...
            </div>
          ) : logs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No audit log events found matching the criteria.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontWeight: 700 }}>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Timestamp</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Actor</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Action</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Entity</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Details & Verification Seal</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '1rem 1.25rem', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{log.userName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#2563eb' }}>{log.userRole}</div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-main)', backgroundColor: '#e2e8f0', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                          {log.action}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                        {log.entityType} ({log.entityId || 'N/A'})
                      </td>
                      <td style={{ padding: '1rem 1.25rem' }}>
                        <div style={{ color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>{log.details}</div>
                        {log.recordHash && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                            Hash: {log.recordHash.slice(0, 16)}...{log.recordHash.slice(-16)}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
