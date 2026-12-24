import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  CheckCircle2,
  Clock,
  Lock,
  ArrowRight,
  AlertCircle,
  HardHat,
  Camera,
  Cpu,
  UserCheck,
  FileCheck2,
} from 'lucide-react';
import { Project, ContractorProgressSubmission } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getCategoryLabel, getTranslatedProject } from '../utils/projectTranslations';
import { CivicMeshBackground } from '../components/CivicMeshBackground';

interface CivicReportMatch {
  id: string;
  trackingCode?: string;
  title?: string;
  issueCategory?: string;
  category?: string;
  locationText?: string;
  location?: string;
  status?: string;
  priorityLevel?: string;
  evidenceHash?: string;
  createdAt?: string;
}

export const TrackCasePage: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';
  const [searchParams, setSearchParams] = useSearchParams();

  const [code, setCode] = useState(searchParams.get('code') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projectMatch, setProjectMatch] = useState<Project | null>(null);
  const [reportMatch, setReportMatch] = useState<CivicReportMatch | null>(null);
  const [sampleProjects, setSampleProjects] = useState<Project[]>([]);

  useEffect(() => {
    fetch('/api/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.projects) setSampleProjects(data.projects.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const initial = searchParams.get('code');
    if (initial) {
      performLookup(initial);
    }
  }, []);

  const performLookup = async (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setProjectMatch(null);
    setReportMatch(null);
    setSearchParams({ code: trimmed });

    try {
      // 1. Try direct project verification code resolution
      const resolveRes = await fetch(`/api/projects/resolve-code/${encodeURIComponent(trimmed)}`);
      if (resolveRes.ok) {
        const resolveData = await resolveRes.json();
        const foundId = resolveData.project?.id || resolveData.id;
        if (foundId) {
          const detailRes = await fetch(`/api/projects/${foundId}`);
          if (detailRes.ok) {
            const detailData = await detailRes.json();
            if (detailData.project) {
              setProjectMatch(detailData.project);
              setLoading(false);
              return;
            }
          }
        }
      }

      // 2. Fallback: search all projects by code, ID, or title
      const allRes = await fetch('/api/projects');
      if (allRes.ok) {
        const allData = await allRes.json();
        const found = (allData.projects || []).find(
          (p: Project) =>
            p.verificationCode?.toLowerCase() === trimmed.toLowerCase() ||
            p.id.toLowerCase() === trimmed.toLowerCase() ||
            p.title.toLowerCase().includes(trimmed.toLowerCase())
        );
        if (found) {
          const detailRes = await fetch(`/api/projects/${found.id}`);
          const detailData = detailRes.ok ? await detailRes.json() : null;
          setProjectMatch(detailData?.project || found);
          setLoading(false);
          return;
        }
      }

      // 3. Check logged-in user's civic reports by tracking code (MS-CIV-...)
      const token = localStorage.getItem('makkalsaantru_token');
      if (token) {
        const repRes = await fetch('/api/civic-reports/my-reports', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (repRes.ok) {
          const repData = await repRes.json();
          const list = repData.reports || repData.civicReports || [];
          const foundRep = list.find(
            (r: CivicReportMatch) =>
              r.trackingCode?.toLowerCase() === trimmed.toLowerCase() ||
              r.id?.toLowerCase() === trimmed.toLowerCase()
          );
          if (foundRep) {
            setReportMatch(foundRep);
            setLoading(false);
            return;
          }
        }
      }

      setError(
        isTA
          ? `"${trimmed}" என்ற குறியீட்டிற்கு பொருந்தும் திட்டம் அல்லது புகார் கிடைக்கவில்லை.`
          : `No public work or civic report found matching "${trimmed}". Try a sample code below.`
      );
    } catch {
      setError(isTA ? 'சேவையகத்தைத் தொடர்புகொள்ள முடியவில்லை.' : 'Unable to reach verification server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(code);
  };

  const translatedProject = projectMatch ? getTranslatedProject(projectMatch, language) : null;
  const submissions: ContractorProgressSubmission[] = projectMatch?.contractorSubmissions || [];
  const latestSubmission = submissions[0] || null;

  return (
    <div id="main-content" style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Clean Dark Architectural Header */}
      <section style={{ background: '#050B1A', color: '#FFFFFF', padding: '3.5rem 0 4rem', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden' }}>
        <CivicMeshBackground variant="compact" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '700px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#38BDF8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.65rem' }}>
              {isTA ? 'நேரடி நிலைக் கண்காணிப்பு' : 'Public Case & Work Tracker'}
            </div>
            <h1 style={{ fontSize: '2.65rem', fontWeight: 700, lineHeight: 1.1, marginBottom: '0.85rem' }}>
              {isTA ? 'திட்டம் அல்லது புகார் நிலையைக் கண்காணிக்கவும்' : 'Track Any Public Work or Complaint'}
            </h1>
            <p style={{ color: '#94A3B8', fontSize: '1.02rem', lineHeight: 1.6, marginBottom: '1.75rem' }}>
              {isTA
                ? 'தள சரிபார்ப்புக் குறியீடு (எ.கா. MS-ROAD-001) அல்லது புகார் குறியீட்டை உள்ளிட்டு நேரடி காலவரிசையைக் காண்க.'
                : 'Enter a site verification code, project name, or civic complaint tracking code to inspect its live progress timeline.'}
            </p>

            <form
              onSubmit={handleSubmit}
              style={{
                display: 'flex',
                gap: '0.5rem',
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.16)',
                borderRadius: '12px',
                padding: '0.4rem 0.4rem 0.4rem 0.95rem',
              }}
            >
              <Search size={17} color="#94A3B8" style={{ alignSelf: 'center', flexShrink: 0 }} />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={isTA ? 'எ.கா. MS-ROAD-001 அல்லது MS-CIV-2026-...' : 'e.g. MS-ROAD-001, MS-CIV-2026-..., or project name'}
                className="font-mono"
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  outline: 'none',
                  boxShadow: 'none',
                }}
              />
              <button type="submit" disabled={loading} className="btn-accent" style={{ padding: '0.55rem 1.15rem' }}>
                {loading ? (isTA ? 'தேடுகிறது...' : 'Tracking...') : (isTA ? 'கண்காணி' : 'Track')}
              </button>
            </form>

            {sampleProjects.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem', marginTop: '1rem' }}>
                <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                  {isTA ? 'மாதிரி குறியீடுகள்:' : 'Quick lookup:'}
                </span>
                {sampleProjects.map((p) => {
                  const chipCode = p.verificationCode || p.title.slice(0, 18);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setCode(chipCode);
                        performLookup(chipCode);
                      }}
                      className="font-mono"
                      style={{
                        fontSize: '0.72rem',
                        padding: '0.22rem 0.6rem',
                        borderRadius: '999px',
                        border: '1px solid rgba(255,255,255,0.15)',
                        background: 'rgba(255,255,255,0.05)',
                        color: '#CBD5E1',
                      }}
                    >
                      {chipCode}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2.5rem' }}>
        {error && (
          <div
            className="civic-card"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              borderColor: 'var(--color-red-border)',
              background: 'var(--color-red-light)',
              color: 'var(--color-red)',
              marginBottom: '1.5rem',
            }}
          >
            <AlertCircle size={18} />
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{error}</span>
          </div>
        )}

        {/* Project Match Result */}
        {projectMatch && translatedProject && (
          <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="civic-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
                    <span className="badge badge-consistent">{getCategoryLabel(projectMatch.category, language)}</span>
                    {projectMatch.verificationCode && (
                      <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--text-subtle)' }}>
                        {projectMatch.verificationCode}
                      </span>
                    )}
                  </div>
                  <h2 style={{ fontSize: '1.65rem', fontWeight: 700, marginBottom: '0.35rem' }}>{translatedProject.title}</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    <MapPin size={14} /> {translatedProject.location}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                    {isTA ? 'அறிவிக்கப்பட்ட முன்னேற்றம்' : 'Reported Progress'}
                  </div>
                  <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                    {projectMatch.reportedProgress}%
                  </div>
                </div>
              </div>

              <div style={{ height: '8px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden', marginBottom: '1.5rem' }}>
                <div style={{ width: `${projectMatch.reportedProgress}%`, height: '100%', background: 'var(--brand-primary)' }} />
              </div>

              {/* 4-Stage Verification Timeline */}
              <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
                {[
                  {
                    icon: HardHat,
                    title: isTA ? 'ஒப்பந்ததாரர் ஆதாரம்' : 'Contractor Claim',
                    done: submissions.length > 0,
                    detail: latestSubmission ? latestSubmission.title : (isTA ? 'காத்திருக்கிறது' : 'Awaiting submission'),
                  },
                  {
                    icon: Camera,
                    title: isTA ? 'பொதுமக்கள் சரிபார்ப்பு' : 'Citizen Corroboration',
                    done: (latestSubmission?.verifications?.length || 0) > 0,
                    detail: `${latestSubmission?.verifications?.length || 0} ${isTA ? 'சான்றுகள்' : 'ground proofs'}`,
                  },
                  {
                    icon: Cpu,
                    title: isTA ? 'AI ஒப்பீடு' : 'AI Synthesis',
                    done: (latestSubmission?.analyses?.length || 0) > 0,
                    detail: latestSubmission?.analyses?.[0]?.result || (isTA ? 'தயார் நிலையில்' : 'Pending analysis'),
                  },
                  {
                    icon: UserCheck,
                    title: isTA ? 'ஆய்வாளர் முடிவு' : 'Inspector Sign-Off',
                    done: (latestSubmission?.decisions?.length || 0) > 0,
                    detail: latestSubmission?.decisions?.[0]?.decision || (isTA ? 'மனித ஆய்வு நிலுவை' : 'Pending human review'),
                  },
                ].map((stage, i) => {
                  const Icon = stage.icon;
                  return (
                    <div
                      key={i}
                      style={{
                        padding: '1rem',
                        borderRadius: '12px',
                        background: 'var(--bg-card-secondary)',
                        border: `1px solid ${stage.done ? 'var(--color-green-border)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <Icon size={17} color={stage.done ? '#0B7A4B' : 'var(--text-subtle)'} />
                        {stage.done ? <CheckCircle2 size={15} color="#0B7A4B" /> : <Clock size={15} color="var(--text-subtle)" />}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.2rem' }}>{stage.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{stage.detail}</div>
                    </div>
                  );
                })}
              </div>

              {latestSubmission?.evidences?.[0]?.sha256Hash && (
                <div
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBottom: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Lock size={15} color="#0B7A4B" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      {isTA ? 'ஆதாரக் கோப்பு பாதுகாப்பாகச் சரிபார்க்கப்பட்டது' : 'Evidence authenticity verified & protected'}
                    </span>
                  </div>
                  <Link to="/transparency" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--brand-primary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <FileCheck2 size={14} /> {isTA ? 'ஆவண சரிபார்ப்பு' : 'Verify Document'}
                  </Link>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to={`/citizen/projects/${projectMatch.id}`} className="btn-outline">
                  {isTA ? 'முழு விவரங்கள்' : 'Open Full Project Dossier'}
                </Link>
                <Link to={`/citizen/projects/${projectMatch.id}/verify`} className="btn-primary">
                  <span>{isTA ? 'களச் சான்று சமர்ப்பி' : 'Submit Ground Verification'}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Civic Report Match Result */}
        {reportMatch && (
          <div className="civic-card animate-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span className="badge badge-review">{reportMatch.status || 'SUBMITTED'}</span>
              <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>
                {reportMatch.trackingCode || reportMatch.id}
              </span>
            </div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              {reportMatch.title || reportMatch.issueCategory || reportMatch.category || 'Civic Issue Report'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              {reportMatch.locationText || reportMatch.location || 'Location recorded via GPS'}
            </p>
            {reportMatch.evidenceHash && (
              <div className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-card-secondary)' }}>
                Record Seal: {reportMatch.evidenceHash}
              </div>
            )}
          </div>
        )}

        {!projectMatch && !reportMatch && !error && (
          <div className="civic-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
            <Search size={28} style={{ color: 'var(--text-subtle)', marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              {isTA ? 'மேலே உள்ள தேடலில் குறியீட்டை உள்ளிடவும்' : 'Enter a Code Above to Inspect Live Status'}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              {isTA
                ? 'அல்லது உடனடியாகப் பார்க்க மேலே உள்ள மாதிரி குறியீடுகளில் ஒன்றைக் கிளிக் செய்யவும்.'
                : 'Or click any quick lookup chip above to inspect a live public work timeline.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
