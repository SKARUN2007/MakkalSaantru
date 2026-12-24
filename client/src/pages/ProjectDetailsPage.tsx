import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  HardHat,
  Camera,
  Lock,
  FileCheck2,
} from 'lucide-react';
import { Project, ContractorProgressSubmission, ProjectStage } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getCategoryLabel, getTranslatedProject } from '../utils/projectTranslations';
import { handleImageError, getEvidenceImageUrl } from '../utils/imageUtils';

export const ProjectDetailsPage: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';
  const { id } = useParams<{ id: string }>();
  const [rawProject, setRawProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`/api/projects/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.project) setRawProject(data.project);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '3.5rem 1.5rem' }}>
        <div className="skeleton-shimmer" style={{ height: '280px' }} />
      </div>
    );
  }

  if (!rawProject) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem' }}>
        <div className="civic-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <AlertCircle size={30} color="#DC2626" style={{ marginBottom: '0.75rem' }} />
          <h2 style={{ marginBottom: '0.4rem' }}>{isTA ? 'திட்டம் கிடைக்கவில்லை' : 'Project Not Found'}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            {isTA ? 'கோரப்பட்ட பொதுப்பணித் திட்டம் இல்லை.' : 'The requested public work could not be located.'}
          </p>
          <Link to="/citizen" className="btn-primary">{isTA ? 'பொதுப்பணிகளுக்குத் திரும்பு' : 'Back to Public Works'}</Link>
        </div>
      </div>
    );
  }

  const project = getTranslatedProject(rawProject, language);
  const submissions: ContractorProgressSubmission[] = rawProject.contractorSubmissions || [];
  const latestSubmission = submissions[0] || null;
  const stages: ProjectStage[] = rawProject.stages || [];

  return (
    <div id="main-content" style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Clean Dark Dossier Header */}
      <section style={{ background: '#060D1F', color: '#FFFFFF', padding: '2.75rem 0 3.25rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="container">
          <Link to="/citizen" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8', fontSize: '0.84rem', fontWeight: 600, marginBottom: '1.25rem' }}>
            <ArrowLeft size={15} /> {isTA ? 'பொதுப்பணிகள் பட்டியல்' : 'All Public Works'}
          </Link>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{ maxWidth: '720px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                <span className="badge badge-consistent">{getCategoryLabel(project.category, language)}</span>
                {project.verificationCode && (
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: '#38BDF8' }}>
                    {project.verificationCode}
                  </span>
                )}
              </div>
              <h1 style={{ fontSize: '2.25rem', fontWeight: 700, lineHeight: 1.15, marginBottom: '0.55rem' }}>
                {project.title}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8', fontSize: '0.94rem' }}>
                <MapPin size={15} color="#38BDF8" /> {project.location}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link to={`/track?code=${encodeURIComponent(project.verificationCode || project.id)}`} className="btn-secondary-glass">
                <FileCheck2 size={16} /> {isTA ? 'காலவரிசை' : 'Track Timeline'}
              </Link>
              <Link to={`/citizen/projects/${project.id}/verify`} className="btn-accent">
                <Camera size={16} />
                <span>{isTA ? 'களச் சான்று சமர்ப்பி' : 'Verify on Ground'}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2.25rem' }}>
        {/* Summary Metrics */}
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          <div className="civic-card">
            <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
              {isTA ? 'ஒதுக்கப்பட்ட நிதி' : 'Sanctioned Budget'}
            </div>
            <div className="font-display" style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.2rem' }}>
              ₹{(Number(project.budget) / 100000).toFixed(2)} L
            </div>
          </div>
          <div className="civic-card">
            <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
              {isTA ? 'அறிவிக்கப்பட்ட முன்னேற்றம்' : 'Reported Progress'}
            </div>
            <div className="font-display" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--brand-primary)', marginTop: '0.2rem' }}>
              {project.reportedProgress}%
            </div>
            <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden', marginTop: '0.5rem' }}>
              <div style={{ width: `${project.reportedProgress}%`, height: '100%', background: 'var(--brand-primary)' }} />
            </div>
          </div>
          <div className="civic-card">
            <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
              {isTA ? 'ஒப்பந்ததாரர் சான்றுகள்' : 'Stage Submissions'}
            </div>
            <div className="font-display" style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.2rem' }}>
              {submissions.length}
            </div>
          </div>
        </div>

        {/* Description & Stages */}
        <div className="grid-2" style={{ marginBottom: '2rem' }}>
          <div className="civic-card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.65rem' }}>
              {isTA ? 'திட்ட விளக்கம்' : 'Scope of Public Work'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.65 }}>
              {project.description}
            </p>
          </div>

          <div className="civic-card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.85rem' }}>
              {isTA ? 'பணி நிலைகள்' : 'Engineering Stages'}
            </h2>
            {stages.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Standard milestone stages apply.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {stages.map((st) => {
                  const hasSub = submissions.some((s) => s.projectStageId === st.id);
                  return (
                    <div
                      key={st.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.6rem 0.85rem',
                        borderRadius: '10px',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '0.86rem',
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{st.sequence}. {st.name}</span>
                      {hasSub ? <CheckCircle2 size={15} color="#0B7A4B" /> : <Clock size={15} color="var(--text-subtle)" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Latest Contractor Claim & Evidence */}
        {latestSubmission && (
          <div className="civic-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HardHat size={18} color="#D97706" />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                  {isTA ? 'சமீபத்திய ஒப்பந்ததாரர் ஆதாரம்' : 'Latest Contractor Stage Claim'}
                </h2>
              </div>
              <span className="badge badge-review">{latestSubmission.status.replace(/_/g, ' ')}</span>
            </div>

            <div className="grid-2" style={{ alignItems: 'start' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>{latestSubmission.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
                  {latestSubmission.claim || latestSubmission.description}
                </p>
                {latestSubmission.evidences?.[0]?.sha256Hash && (
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', padding: '0.65rem 0.8rem', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '0.4rem', wordBreak: 'break-all' }}>
                    <Lock size={13} color="#0B7A4B" style={{ flexShrink: 0 }} />
                    <span>Verification Seal: {latestSubmission.evidences[0].sha256Hash}</span>
                  </div>
                )}
              </div>

              {latestSubmission.evidences?.[0]?.fileUrl && (
                <img
                  src={getEvidenceImageUrl(latestSubmission.evidences[0].fileUrl)}
                  onError={handleImageError}
                  alt={latestSubmission.title}
                  style={{ width: '100%', maxHeight: '260px', objectFit: 'cover', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
