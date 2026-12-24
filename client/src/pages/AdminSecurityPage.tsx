import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CivicMeshBackground } from '../components/CivicMeshBackground';
import {
  ShieldCheck,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Search,
  Key,
  FileCheck,
  Users,
  Activity,
  Cpu,
  RefreshCw,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface SecuritySummary {
  totalEvents: number;
  failedLoginCount: number;
  accessDeniedCount: number;
  rateLimitCount: number;
  invalidUploadCount: number;
  integrityWarningCount: number;
}

interface SecurityEventItem {
  id: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  userId?: string | null;
  userName?: string | null;
  userRole?: string | null;
  endpoint: string;
  description: string;
  timestamp: string;
}

interface SecurityControlItem {
  name: string;
  status: string;
  detail: string;
}

export const AdminSecurityPage: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';

  const [summary, setSummary] = useState<SecuritySummary | null>(null);
  const [events, setEvents] = useState<SecurityEventItem[]>([]);
  const [controls, setControls] = useState<SecurityControlItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetchSecurityData();
  }, [typeFilter, severityFilter, searchQuery]);

  const fetchSecurityData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('makkalsaantru_token') || '';

      // 1. Fetch Controls Status
      const statusRes = await fetch('/api/admin/security/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const statusData = await statusRes.json();
      if (statusRes.ok && statusData.controls) {
        setControls(statusData.controls);
      }

      // 2. Fetch Security Events
      const queryParams = new URLSearchParams();
      if (typeFilter !== 'ALL') queryParams.append('type', typeFilter);
      if (severityFilter !== 'ALL') queryParams.append('severity', severityFilter);
      if (searchQuery.trim() !== '') queryParams.append('search', searchQuery.trim());

      const eventsRes = await fetch(`/api/admin/security/events?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const eventsData = await eventsRes.json();
      if (eventsRes.ok && eventsData.events) {
        setEvents(eventsData.events);
        setSummary(eventsData.summary);
      }
    } catch (err) {
      console.warn('Failed to fetch admin security data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <span className="badge badge-mismatch" style={{ backgroundColor: '#450a0a', color: '#fca5a5', border: '1px solid #991b1b' }}>🔴 CRITICAL</span>;
      case 'HIGH':
        return <span className="badge badge-mismatch">🟠 HIGH</span>;
      case 'MEDIUM':
        return <span className="badge badge-review">🟡 MEDIUM</span>;
      case 'LOW':
        return <span className="badge badge-consistent">🔵 LOW</span>;
      default:
        return <span className="badge badge-consistent">{severity}</span>;
    }
  };

  return (
    <div style={{ paddingBottom: '3rem' }}>
      {/* Living DPI Cyber Security Command Header */}
      <div style={{
        background: '#050B1A',
        color: '#ffffff',
        padding: '3rem 0 3.5rem',
        marginBottom: '2.25rem',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <CivicMeshBackground variant="compact" image="/admin_hero.png" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#38BDF8', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.6rem' }}>
                <ShieldCheck size={15} /> Security & Cryptographic Audit Command
              </div>
              <h1 style={{ fontSize: '2.35rem', fontWeight: 700, color: '#ffffff', margin: '0 0 0.5rem' }}>
                Security & Audit Center
              </h1>
              <p style={{ color: '#94A3B8', fontSize: '0.98rem', margin: 0, maxWidth: '640px' }}>
                Real-time security events, evidence authenticity verification, traffic protection, and upload safety controls.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={fetchSecurityData}
                className="btn-accent"
              >
                <RefreshCw size={15} /> Refresh Audit Logs
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span className="badge badge-consistent" style={{ backgroundColor: 'var(--color-green-light)', color: '#16a34a', border: '1px solid var(--color-green-border)' }}>
                ROLE: SYSTEM ADMINISTRATOR
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Lock size={14} className="text-emerald-600" /> Real-Time Cybersecurity Command Center
              </span>
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Cybersecurity & Threat Event Monitoring
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Real-time monitoring of sign-in activity, traffic limits, upload checks, and record integrity alerts.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={fetchSecurityData} className="btn-outline" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <RefreshCw size={16} /> Refresh Security Logs
            </button>
            <Link to="/admin/audit" className="btn-primary">
              Chained Audit Trail
            </Link>
          </div>
        </div>

        {/* TOP METRIC CARDS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Failed Login Attempts
            </span>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', marginTop: '0.2rem' }}>
              {summary ? summary.failedLoginCount : 0}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Auth Failures Tracked</span>
          </div>

          <div className="card" style={{ padding: '1.25rem', backgroundColor: 'var(--color-red-light)', border: '1px solid var(--color-red-border)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-red)', textTransform: 'uppercase' }}>
              Access Denied Events
            </span>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#dc2626', marginTop: '0.2rem' }}>
              {summary ? summary.accessDeniedCount : 0}
            </div>
            <span style={{ fontSize: '0.75rem', color: '#F87171' }}>Unauthorized Access Attempts</span>
          </div>

          <div className="card" style={{ padding: '1.25rem', backgroundColor: 'var(--color-amber-light)', border: '1px solid var(--color-amber-border)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#b45309', textTransform: 'uppercase' }}>
              Rate Limit Triggers
            </span>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#d97706', marginTop: '0.2rem' }}>
              {summary ? summary.rateLimitCount : 0}
            </div>
            <span style={{ fontSize: '0.75rem', color: '#b45309' }}>Brute-Force Safeguards</span>
          </div>

          <div className="card" style={{ padding: '1.25rem', backgroundColor: 'var(--brand-primary-soft)', border: '1px solid var(--border-strong)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase' }}>
              Invalid Upload Rejections
            </span>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#2563eb', marginTop: '0.2rem' }}>
              {summary ? summary.invalidUploadCount : 0}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--brand-primary)' }}>Magic Byte Signature Mismatch</span>
          </div>

          <div className="card" style={{ padding: '1.25rem', backgroundColor: 'rgba(168, 85, 247, 0.14)', border: '1px solid rgba(192, 132, 252, 0.32)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#C084FC', textTransform: 'uppercase' }}>
              Integrity Warnings
            </span>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#C084FC', marginTop: '0.2rem' }}>
              {summary ? summary.integrityWarningCount : 0}
            </div>
            <span style={{ fontSize: '0.75rem', color: '#C084FC' }}>Evidence Integrity Alerts</span>
          </div>
        </div>

        {/* ACTIVE SECURITY CONTROLS PANEL */}
        <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ShieldCheck size={18} className="text-emerald-600" /> REAL ACTIVE SECURITY CONTROLS MATRIX
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {controls.map((ctrl, idx) => (
              <div key={idx} style={{ backgroundColor: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>{ctrl.name}</strong>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#16a34a', backgroundColor: 'var(--color-green-light)', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid var(--color-green-border)' }}>
                    {ctrl.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{ctrl.detail}</div>
              </div>
            ))}
          </div>
        </div>

        {/* GOVERNMENT ENTERPRISE SECURITY ARCHITECTURE DISPLAY PANEL */}
        <div style={{ 
          background: 'linear-gradient(135deg, #0b132b 0%, #1c2541 100%)', 
          color: '#ffffff', 
          borderRadius: '12px', 
          padding: '1.75rem', 
          marginBottom: '2rem',
          borderTop: '3px solid #fbbf24',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
            <ShieldCheck size={22} style={{ color: '#fbbf24' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ffffff', margin: 0, letterSpacing: '-0.01em' }}>
              {isTA ? 'அரசுப் பாதுகாப்பு சான்றளிப்புக் கட்டமைப்பு (Enterprise Security Architecture)' : 'GOVERNMENT ENTERPRISE SECURITY & DEFENSE-IN-DEPTH ARCHITECTURE'}
            </h3>
          </div>
          <p style={{ fontSize: '0.88rem', color: '#94a3b8', marginBottom: '1.25rem', maxWidth: '850px' }}>
            {isTA 
              ? 'மக்கள் சான்று தளம் பயனர் அங்கீகாரம், தரவு மேலாண்மை, வீதக் கட்டுப்பாடு மற்றும் AI தனிமைப்படுத்தலை GIGW 3.0 அரசுக் தரநிலைகளின்படி முழுமையாகப் பாதுகாக்கிறது.'
              : 'MakkalSaantru enforces end-to-end defense-in-depth across authentication, data integrity, rate limiting, and AI provider isolation under GIGW 3.0 cyber standards.'}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
            {[
              { icon: Lock, color: '#38bdf8', title: isTA ? 'பாதுகாப்பான உள்நுழைவு' : 'Secure Session Auth', subtitle: 'Encrypted 24h Official Sessions' },
              { icon: Users, color: '#a7f3d0', title: isTA ? 'பங்கு அடிப்படையிலான அணுகல்' : 'Role-Based Access Control', subtitle: 'Citizen / Inspector / Admin Portals' },
              { icon: FileCheck, color: '#fde047', title: isTA ? 'தணிக்கைப் பதிவேடு சங்கிலி' : 'Chained Tamper Audit Log', subtitle: 'Immutable Append-Only Audit Trail' },
              { icon: FileCheck, color: '#cbd5e1', title: isTA ? 'மேஜிக்-பைட் கோப்பு பாதுகாப்பு' : 'Magic-Byte File Signature', subtitle: 'Binary Header Content Validation' },
              { icon: ShieldCheck, color: '#34d399', title: isTA ? 'சான்று பாதுகாப்பு முத்திரை' : 'Evidence Authenticity Seal', subtitle: 'Tamper-Proof File Verification' },
              { icon: Activity, color: '#f87171', title: isTA ? 'API வீதக் கட்டுப்பாடு' : 'Express API Rate Limiting', subtitle: 'DDoS & Brute-Force Rate Guard' },
              { icon: Key, color: '#fbbf24', title: isTA ? 'ரகசிய விசை பாதுகாப்பு' : 'Key Isolation (.env scan)', subtitle: 'Zero Secret Leakage Protection' },
              { icon: Cpu, color: '#60a5fa', title: isTA ? 'AI உள்ளீட்டு பாதுகாப்பு' : 'Prompt Injection Isolation', subtitle: 'Sanitized AI Context & Payloads' },
            ].map((ctrl, idx) => {
              const IconComp = ctrl.icon;
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: '#16213e',
                    padding: '0.85rem 1rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)', padding: '0.45rem', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <IconComp size={18} style={{ color: ctrl.color }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#f8fafc' }}>{ctrl.title}</div>
                      <div style={{ fontSize: '0.73rem', color: '#94a3b8' }}>{ctrl.subtitle}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.15)', padding: '0.15rem 0.5rem', borderRadius: '9999px', border: '1px solid rgba(16, 185, 129, 0.3)', flexShrink: 0 }}>
                    ✓ ACTIVE
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '0.82rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={16} style={{ color: '#fbbf24', flexShrink: 0 }} />
            <span>
              {isTA 
                ? '"பாதுகாப்புக் கட்டுப்பாடுகள் தளத்தைப் பாதுகாக்குகின்றன; மனித ஆய்வாளர் மட்டுமே முடிவை உறுதி செய்கிறார்."'
                : '"Security controls protect the platform infrastructure; human verification confirms ground proof truthfulness."'}
            </span>
          </div>
        </div>

        {/* SECURITY EVENT LOGS BAR & TABLE */}
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              SECURITY THREAT EVENTS LOG ({events.length})
            </h3>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                style={{ padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', fontSize: '0.8rem' }}
              >
                <option value="ALL">All Event Types</option>
                <option value="ACCESS_DENIED">ACCESS_DENIED</option>
                <option value="INVALID_UPLOAD">INVALID_UPLOAD</option>
                <option value="FAILED_LOGIN">FAILED_LOGIN</option>
                <option value="LOGIN_RATE_LIMITED">LOGIN_RATE_LIMITED</option>
                <option value="INTEGRITY_MISMATCH">INTEGRITY_MISMATCH</option>
                <option value="MALFORMED_INPUT">MALFORMED_INPUT</option>
              </select>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                style={{ padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', fontSize: '0.8rem' }}
              >
                <option value="ALL">All Severities</option>
                <option value="CRITICAL">🔴 CRITICAL</option>
                <option value="HIGH">🟠 HIGH</option>
                <option value="MEDIUM">🟡 MEDIUM</option>
                <option value="LOW">🔵 LOW</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              Loading security event logs...
            </div>
          ) : events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No security threat events recorded for selected criteria.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontWeight: 700 }}>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Timestamp</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Severity</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Event Type</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Endpoint</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Actor</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Security Description</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((evt) => (
                    <tr key={evt.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '1rem 1.25rem', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                        {new Date(evt.timestamp).toLocaleString()}
                      </td>
                      <td style={{ padding: '1rem' }}>{getSeverityBadge(evt.severity)}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-main)', backgroundColor: '#e2e8f0', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                          {evt.type}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', color: '#2563eb', fontFamily: 'monospace', fontSize: '0.78rem' }}>
                        {evt.endpoint}
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                        {evt.userName || 'Anonymous Client'} ({evt.userRole || 'N/A'})
                      </td>
                      <td style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)' }}>
                        {evt.description}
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
