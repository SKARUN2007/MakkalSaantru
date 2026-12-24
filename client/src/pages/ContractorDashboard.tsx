import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HardHat,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  RefreshCw,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { Project, ContractorProgressSubmission } from '../types';
import { handleImageError, getEvidenceImageUrl } from '../utils/imageUtils';
import { useLanguage } from '../context/LanguageContext';
import { CivicMeshBackground } from '../components/CivicMeshBackground';

export const ContractorDashboard: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<any | null>(null);

  const checkUserStatus = () => {
    const userStr = localStorage.getItem('makkalsaantru_user');
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch {
        setCurrentUser(null);
      }
    } else {
      setCurrentUser(null);
    }
  };

  const handleDemoContractorLogin = async () => {
    setLoginLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'contractor@makkalsaantru.gov.in',
          password: 'contractor123',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed demo contractor login');

      localStorage.setItem('makkalsaantru_token', data.token);
      localStorage.setItem('makkalsaantru_user', JSON.stringify(data.user));
      localStorage.setItem('ms_auth_token', data.token);
      setCurrentUser(data.user);
      await fetchAssignedProjects();
    } catch (err: any) {
      setError(err.message || 'Demo contractor login failed.');
    } finally {
      setLoginLoading(false);
    }
  };

  const fetchAssignedProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('makkalsaantru_token') || localStorage.getItem('ms_auth_token');
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/contractor/assigned-projects', { headers });
      if (!res.ok) {
        throw new Error('Sign in with a Contractor account to view assigned public works.');
      }
      const data = await res.json();
      setProjects(data.projects || []);
    } catch (err: any) {
      setError(err.message || 'Error loading assigned projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUserStatus();
    fetchAssignedProjects();
  }, []);

  const getStatusBadge = (status?: string) => {
    if (status === 'VERIFIED') return <span className="badge badge-consistent"><CheckCircle2 size={12} /> Verified</span>;
    if (status === 'MORE_EVIDENCE_REQUIRED' || status === 'NOT_CONFIRMED') {
      return <span className="badge badge-mismatch"><AlertTriangle size={12} /> {status.replace(/_/g, ' ')}</span>;
    }
    return <span className="badge badge-review"><Clock size={12} /> {(status || 'AWAITING_VERIFICATION').replace(/_/g, ' ')}</span>;
  };

  return (
    <div id="main-content" style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Clean DPI Header */}
      <section style={{ background: '#050B1A', color: '#FFFFFF', padding: '3.25rem 0 3.75rem', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden' }}>
        <CivicMeshBackground variant="compact" image="/gov_hero_banner.jpg" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{ maxWidth: '660px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.74rem', fontWeight: 600, color: '#FBBF24', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.65rem' }}>
                <HardHat size={14} /> {isTA ? 'ஒப்பந்ததாரர் பணியிடம்' : 'Contractor Execution Workspace'}
              </div>
              <h1 style={{ fontSize: '2.45rem', fontWeight: 700, lineHeight: 1.12, marginBottom: '0.55rem' }}>
                {isTA ? 'ஒதுக்கப்பட்ட பொதுப்பணிகள் & நிலை ஆதாரங்கள்' : 'Assigned Works & Stage Evidence'}
              </h1>
              <p style={{ color: '#94A3B8', fontSize: '1rem', lineHeight: 1.6 }}>
                {isTA
                  ? 'ஒவ்வொரு பணி நிலைக்கும் நேரடி புகைப்பட ஆதாரங்களைப் பதிவேற்றி கள ஆய்வாளர்களின் சரிபார்ப்புக்குச் சமர்ப்பிக்கவும்.'
                  : 'Upload stage-by-stage field photography and respond to inspector verification requests.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button type="button" onClick={fetchAssignedProjects} className="btn-secondary-glass">
                <RefreshCw size={15} /> {isTA ? 'புதுப்பி' : 'Refresh'}
              </button>
              {(!currentUser || currentUser.role !== 'CONTRACTOR') && (
                <button type="button" onClick={handleDemoContractorLogin} disabled={loginLoading} className="btn-accent">
                  <HardHat size={15} />
                  {loginLoading ? 'Signing in...' : (isTA ? 'டெமோ ஒப்பந்ததாரர் உள்நுழைவு' : 'One-Click Demo Login')}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2.25rem' }}>
        {error && (
          <div className="civic-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderColor: 'var(--color-amber-border)', background: 'var(--color-amber-light)', marginBottom: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--color-amber)', fontWeight: 600, fontSize: '0.9rem' }}>
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
            <button type="button" onClick={handleDemoContractorLogin} disabled={loginLoading} className="btn-primary">
              {loginLoading ? 'Signing in...' : 'Sign In as Demo Contractor'}
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid-2">
            {[1, 2].map((i) => (
              <div key={i} className="civic-card"><div className="skeleton-shimmer" style={{ height: '220px' }} /></div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="civic-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
            <HardHat size={28} style={{ color: 'var(--text-subtle)', marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.35rem' }}>No Assigned Projects Loaded</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Use One-Click Demo Login above to inspect assigned road, water, and building works.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {projects.map((project) => {
              const submissions: ContractorProgressSubmission[] = project.contractorSubmissions || [];
              const latest = submissions[0];
              return (
                <div key={project.id} className="civic-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                        <span className="badge badge-consistent">{project.category}</span>
                        {project.verificationCode && (
                          <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>
                            {project.verificationCode}
                          </span>
                        )}
                      </div>
                      <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.25rem' }}>{project.title}</h2>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        <MapPin size={14} /> {project.location}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <Link to={`/citizen/projects/${project.id}`} className="btn-outline" style={{ padding: '0.52rem 0.9rem', fontSize: '0.84rem' }}>
                        View Dossier
                      </Link>
                      <Link to={`/contractor/projects/${project.id}/progress/new`} className="btn-primary" style={{ padding: '0.52rem 0.95rem', fontSize: '0.84rem' }}>
                        <Upload size={15} /> Upload Stage Proof
                      </Link>
                    </div>
                  </div>

                  {/* Stages Strip */}
                  {project.stages && project.stages.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      {project.stages.map((st) => (
                        <span
                          key={st.id}
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            padding: '0.28rem 0.65rem',
                            borderRadius: '8px',
                            background: 'var(--bg-card-secondary)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {st.sequence}. {st.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Latest Submission Preview */}
                  {latest && (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '1.25rem',
                        padding: '1.1rem',
                        borderRadius: '12px',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                            Latest Stage Claim (v{latest.version})
                          </span>
                          {getStatusBadge(latest.status)}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '0.3rem' }}>{latest.title}</div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.55, marginBottom: '0.75rem' }}>
                          {latest.claim || latest.description}
                        </p>
                        {latest.evidences?.[0]?.sha256Hash && (
                          <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Lock size={12} color="#0B7A4B" />
                            <span>{latest.evidences[0].sha256Hash.slice(0, 28)}...</span>
                          </div>
                        )}
                      </div>

                      {latest.evidences?.[0]?.fileUrl && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                          <img
                            src={getEvidenceImageUrl(latest.evidences[0].fileUrl)}
                            onError={handleImageError}
                            alt={latest.title}
                            style={{ width: '100%', maxWidth: '240px', height: '140px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                    <span>{submissions.length} total progress submissions</span>
                    <Link to={`/track?code=${encodeURIComponent(project.verificationCode || project.id)}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                      Track Timeline <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
