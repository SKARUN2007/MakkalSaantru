import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Database,
  Lock,
  Search,
  ArrowRight,
  Building2,
  FileCheck2,
  Activity,
  Users,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Project } from '../types';
import { CivicMeshBackground } from '../components/CivicMeshBackground';

export const AdminDashboard: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';
  const [searchTerm, setSearchTerm] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    fetch('/api/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.projects) setProjects(data.projects);
      })
      .catch(() => {});
  }, []);

  const auditLogs = [
    {
      id: 'LOG-109',
      action: 'INTEGRITY_VERIFIED',
      user: 'System Verifier',
      details: isTA ? 'சான்று EV-8812-க்கான பாதுகாப்பு முத்திரை உறுதிசெய்யப்பட்டது' : 'Authenticity seal confirmed for Evidence EV-8812',
      timestamp: '2026-09-07 10:15',
      status: 'VERIFIED',
    },
    {
      id: 'LOG-108',
      action: 'SESSION_VERIFIED',
      user: 'inspector@makkalsaantru.gov.in',
      details: isTA ? 'கள ஆய்வாளர் அமர்வு தொடங்கியது' : 'Inspector session verified and active',
      timestamp: '2026-09-07 09:42',
      status: 'SUCCESS',
    },
    {
      id: 'LOG-107',
      action: 'PROJECT_REGISTERED',
      user: 'admin@makkalsaantru.gov.in',
      details: isTA ? 'புதிய பொதுப்பணித் திட்டம் சேர்க்கப்பட்டது' : 'Registered public work in open registry',
      timestamp: '2026-09-07 08:30',
      status: 'CREATED',
    },
    {
      id: 'LOG-106',
      action: 'QR_VERIFICATION_ISSUED',
      user: 'admin@makkalsaantru.gov.in',
      details: isTA ? 'தள QR சரிபார்ப்புக் குறியீடு உருவாக்கப்பட்டது' : 'Generated signed site QR verification code',
      timestamp: '2026-09-07 07:15',
      status: 'SUCCESS',
    },
  ];

  const filteredLogs = auditLogs.filter(
    (log) =>
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="main-content" style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Clean Architectural Header */}
      <section style={{ background: '#050B1A', color: '#FFFFFF', padding: '3.25rem 0 3.75rem', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden' }}>
        <CivicMeshBackground variant="compact" image="/admin_hero.png" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{ maxWidth: '680px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.74rem', fontWeight: 600, color: '#38BDF8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.65rem' }}>
                <ShieldCheck size={14} /> {isTA ? 'நிர்வாகம் & பாதுகாப்பு மையம்' : 'System Administration & Security'}
              </div>
              <h1 style={{ fontSize: '2.45rem', fontWeight: 700, lineHeight: 1.12, marginBottom: '0.55rem' }}>
                {isTA ? 'தணிக்கை, அணுகல் & பதிவேடு கட்டுப்பாடு' : 'Audit Trail, Access & Registry Control'}
              </h1>
              <p style={{ color: '#94A3B8', fontSize: '1rem', lineHeight: 1.6 }}>
                {isTA
                  ? 'தணிக்கைப் பதிவுகள், துறைப் பட்டியல் மற்றும் பாதுகாப்பு நிகழ்வுகளை ஒரே இடத்தில் கண்காணிக்கவும்.'
                  : 'Monitor tamper-proof audit logs, authority routing directories, QR verification codes, and live security events.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <Link to="/admin/security" className="btn-accent">
                <ShieldCheck size={15} /> Security Events
              </Link>
              <Link to="/admin/audit" className="btn-secondary-glass">
                <FileCheck2 size={15} /> Chained Audit Log
              </Link>
              <Link to="/admin/authorities" className="btn-secondary-glass">
                <Users size={15} /> Authority Directory
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2.25rem' }}>
        {/* KPI Row */}
        <div className="grid-4" style={{ marginBottom: '2rem' }}>
          {[
            { icon: Database, label: 'Tracked Public Works', value: `${projects.length}`, sub: 'Active in registry' },
            { icon: Lock, label: 'Evidence Integrity', value: 'Tamper-Proof', sub: 'Verified audit records' },
            { icon: ShieldCheck, label: 'Access Control', value: '4-Role Access', sub: 'Role-protected portals' },
            { icon: Activity, label: 'Service Status', value: 'Healthy', sub: 'Live monitoring active' },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="civic-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>{stat.label}</span>
                  <Icon size={16} style={{ color: 'var(--brand-primary)' }} />
                </div>
                <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>{stat.value}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{stat.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Registered Projects with QR Code Management */}
        <div className="civic-card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building2 size={18} style={{ color: 'var(--brand-primary)' }} />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Registered Public Works & Site QR Codes</h2>
            </div>
            <Link to="/transparency" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brand-primary)' }}>
              Open Ledger →
            </Link>
          </div>
          <div className="grid-3">
            {projects.slice(0, 6).map((p) => (
              <div key={p.id} style={{ padding: '1rem', borderRadius: '12px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem' }}>
                  <span className="badge badge-consistent">{p.category}</span>
                  <span className="font-mono" style={{ color: 'var(--text-subtle)' }}>{p.verificationCode}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{p.title}</div>
                <Link to={`/admin/projects/${p.id}/verification-code`} style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brand-primary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginTop: 'auto' }}>
                  Manage QR Tag <ArrowRight size={13} />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Stream */}
        <div className="civic-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Recent System Audit Events</h2>
            <div style={{ position: 'relative', minWidth: '240px' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter audit logs..."
                style={{ width: '100%', padding: '0.48rem 0.85rem 0.48rem 2.15rem', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-card)', color: 'var(--text-main)', fontSize: '0.84rem' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', color: 'var(--text-subtle)', fontSize: '0.72rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.65rem 0.5rem' }}>Event</th>
                  <th style={{ padding: '0.65rem 0.5rem' }}>Actor</th>
                  <th style={{ padding: '0.65rem 0.5rem' }}>Details</th>
                  <th style={{ padding: '0.65rem 0.5rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td className="font-mono" style={{ padding: '0.8rem 0.5rem', fontWeight: 600 }}>{log.action}</td>
                    <td style={{ padding: '0.8rem 0.5rem', color: 'var(--text-muted)' }}>{log.user}</td>
                    <td style={{ padding: '0.8rem 0.5rem' }}>{log.details}</td>
                    <td style={{ padding: '0.8rem 0.5rem' }}><span className="badge badge-consistent">{log.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
