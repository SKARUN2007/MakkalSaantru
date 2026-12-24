import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { QrCode, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { Project } from '../types';
import { CivicMeshBackground } from '../components/CivicMeshBackground';

export const QRResolvePage: React.FC = () => {
  const [code, setCode] = useState<string>('');
  const [resolvedProject, setResolvedProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleResolveCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResolvedProject(null);

    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a project verification code.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/projects/resolve-code/${trimmed}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Project verification code not recognized.');
      }
      setResolvedProject(data.project);
    } catch (err: any) {
      setError(err.message || 'Project verification code not recognized.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="main-content" style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      <section style={{ background: '#050B1A', color: '#FFFFFF', padding: '3rem 0 3.75rem', position: 'relative', overflow: 'hidden', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <CivicMeshBackground variant="compact" />
        <div className="container" style={{ maxWidth: '640px', position: 'relative', zIndex: 2 }}>
          <Link to="/citizen" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8', fontWeight: 600, fontSize: '0.84rem', marginBottom: '1.1rem' }}>
            <ArrowLeft size={15} /> Back to Public Works
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(56,189,248,0.14)', color: '#38BDF8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <QrCode size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>QR Site Code Lookup</h1>
              <p style={{ color: '#94A3B8', fontSize: '0.92rem', marginTop: '0.2rem' }}>
                Enter the verification code displayed on a public work site board.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ maxWidth: '640px', marginTop: '-1.5rem', position: 'relative', zIndex: 3 }}>
        <div className="civic-card" style={{ boxShadow: 'var(--shadow-lg)' }}>
          {error && (
            <div style={{ background: 'var(--color-red-light)', border: '1px solid var(--color-red-border)', color: 'var(--color-red)', padding: '0.85rem 1rem', borderRadius: '10px', fontSize: '0.86rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={17} /> {error}
            </div>
          )}

          {!resolvedProject ? (
            <form onSubmit={handleResolveCode}>
              <div style={{ background: 'var(--bg-subtle)', padding: '0.9rem 1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)', marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Quick Site Code Shortcuts
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {['MS-ROAD-001', 'MS-WATER-002', 'MS-STREET-003', 'MS-SAN-004', 'MS-SCHOOL-005'].map((demoCode) => (
                    <button
                      key={demoCode}
                      type="button"
                      onClick={() => setCode(demoCode)}
                      className="font-mono"
                      style={{
                        padding: '0.32rem 0.6rem',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-strong)',
                        borderRadius: '6px',
                        color: 'var(--text-main)',
                      }}
                    >
                      {demoCode}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  Verification Code
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. MS-ROAD-001"
                  required
                  className="font-mono"
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-main)',
                    fontSize: '0.98rem',
                    textTransform: 'uppercase',
                  }}
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-100 btn-lg">
                {loading ? 'Validating Code...' : 'Resolve Site Code'}
              </button>
            </form>
          ) : (
            <div style={{ background: 'var(--color-green-light)', border: '1px solid var(--color-green-border)', padding: '1.25rem', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.5rem', color: 'var(--color-green)', fontSize: '0.82rem', fontWeight: 700 }}>
                <CheckCircle2 size={17} /> Verified Site Code ({resolvedProject.verificationCode})
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.35rem' }}>{resolvedProject.title}</h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '1.15rem' }}>
                {resolvedProject.location} • <strong>{resolvedProject.category}</strong>
              </p>
              <button
                type="button"
                onClick={() => navigate(`/citizen/projects/${resolvedProject.id}/verify`)}
                className="btn-primary w-100 btn-lg"
                style={{ background: '#0B7A4B', color: '#FFFFFF' }}
              >
                <span>Proceed to Ground Verification</span>
                <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
