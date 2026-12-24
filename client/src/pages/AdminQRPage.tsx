import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ShieldCheck, ArrowLeft, AlertCircle, MapPin, IndianRupee } from 'lucide-react';
import { Project } from '../types';
import { Logo } from '../components/Logo';

const formatINR = (amount?: number) => {
  if (!amount) return '₹45.0 L';
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const AdminQRPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [qrImgFailed, setQrImgFailed] = useState<boolean>(false);

  useEffect(() => {
    if (id) {
      fetchProject(id);
    }
  }, [id]);

  const fetchProject = async (projectId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const data = await response.json();
      if (response.ok && data.project) {
        setProject(data.project);
      }
    } catch (err) {
      console.error('Failed to fetch project:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading Official Site Verification Signboard...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container" style={{ padding: '4rem 0' }}>
        <div className="glass-3d-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <AlertCircle size={32} style={{ color: '#EF4444', margin: '0 auto 1rem' }} />
          <h2 style={{ color: 'var(--text-main)' }}>Project Not Found</h2>
          <Link to="/admin" className="btn-primary">Return to Admin Portal</Link>
        </div>
      </div>
    );
  }

  const verificationCode = project.verificationCode || `MS-${project.category}-00${project.id.slice(-1)}`;
  const qrTargetUrl = `${window.location.origin}/citizen/qr-resolve?code=${encodeURIComponent(verificationCode)}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(qrTargetUrl)}`;

  return (
    <div style={{ padding: '2.5rem 0 4rem' }}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #ffffff !important; }
          .signboard-sheet {
            box-shadow: none !important;
            border: 3px solid #060D1F !important;
            background: #ffffff !important;
            color: #060D1F !important;
          }
        }
      `}</style>

      <div className="container" style={{ maxWidth: '680px' }}>
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link
            to="/admin"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: 'var(--brand-primary)',
              fontWeight: 700,
              fontSize: '0.88rem',
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={16} /> Back to Administrator Portal
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="neon-gold-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.55rem 1.1rem',
              borderRadius: '10px',
              fontSize: '0.84rem',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <Printer size={16} /> Print Official Site Signboard
          </button>
        </div>

        {/* PRINTABLE BILINGUAL SITE SIGNBOARD */}
        <div
          className="glass-3d-card signboard-sheet"
          style={{
            textAlign: 'center',
            padding: '2.25rem 2rem',
            borderTop: '5px solid #FBBF24',
          }}
        >
          {/* Official Brand Header */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <Logo size={38} />
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.72rem',
              fontWeight: 800,
              color: '#FBBF24',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              padding: '0.28rem 0.75rem',
              borderRadius: '999px',
              background: 'rgba(251, 191, 36, 0.14)',
              border: '1px solid rgba(251, 191, 36, 0.35)',
              marginBottom: '0.85rem',
            }}
          >
            <ShieldCheck size={14} /> Official Public Works Site Signboard &bull; பொதுப்பணி சரிபார்ப்புப் பலகை
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 0.45rem' }}>
            {project.title.replace(/\s*\(DEMO\)\s*/gi, '')}
          </h1>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0 0 1.4rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <MapPin size={15} style={{ color: '#38BDF8' }} /> {project.location} &bull; <strong>{project.category}</strong>
          </p>

          {/* Project Budget & Progress Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.75rem',
              maxWidth: '420px',
              margin: '0 auto 1.65rem',
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sanctioned Budget</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FBBF24', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                <IndianRupee size={14} /> {formatINR(project.budget).replace('₹', '')}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Reported Progress</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#34D399' }}>
                {project.reportedProgress}%
              </div>
            </div>
          </div>

          {/* Scannable QR Code Frame */}
          <div
            style={{
              display: 'inline-block',
              backgroundColor: '#FFFFFF',
              border: '4px solid #FBBF24',
              borderRadius: '16px',
              padding: '1.25rem',
              marginBottom: '1.35rem',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.25)',
            }}
          >
            {!qrImgFailed ? (
              <img
                src={qrImageUrl}
                alt={`QR Code for ${verificationCode}`}
                width={200}
                height={200}
                onError={() => setQrImgFailed(true)}
                style={{ display: 'block', borderRadius: '6px' }}
              />
            ) : (
              <div style={{ width: '200px', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#060D1F', fontWeight: 800, fontFamily: 'monospace' }}>
                {verificationCode}
              </div>
            )}

            <div
              className="font-mono"
              style={{
                marginTop: '0.75rem',
                fontSize: '1.1rem',
                fontWeight: 900,
                color: '#060D1F',
                letterSpacing: '0.06em',
              }}
            >
              {verificationCode}
            </div>
          </div>

          <div style={{ fontSize: '0.86rem', color: 'var(--text-main)', fontWeight: 700, marginBottom: '0.35rem' }}>
            Scan to Inspect Progress &amp; Submit Citizen Photo Proof
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            பணியின் முன்னேற்றத்தைச் சரிபார்க்கவும் புகைப்படச் சான்று சமர்ப்பிக்கவும் இந்த QR குறியீட்டை ஸ்கேன் செய்யவும்.
          </div>

          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              padding: '0.65rem 0.9rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.76rem',
              color: 'var(--text-muted)',
              wordBreak: 'break-all',
            }}
          >
            Verification Link: <code style={{ color: '#38BDF8' }}>{qrTargetUrl}</code>
          </div>
        </div>
      </div>
    </div>
  );
};
