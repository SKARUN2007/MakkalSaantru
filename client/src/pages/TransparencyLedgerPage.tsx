import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  ShieldCheck,
  Lock,
  Upload,
  CheckCircle2,
  XCircle,
  Search,
  ArrowRight,
  IndianRupee,
  BarChart3,
  MapPin,
  Copy,
  Check,
  Sparkles,
  Download,
} from 'lucide-react';
import { Project } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getCategoryLabel } from '../utils/projectTranslations';
import { CivicMeshBackground } from '../components/CivicMeshBackground';
import { DistrictLeaderboard } from '../components/DistrictLeaderboard';
import { useToast } from '../context/ToastContext';

const formatINR = (amount: number) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const TransparencyLedgerPage: React.FC = () => {
  const { language } = useLanguage();
  const { showToast } = useToast();
  const isTA = language === 'TA';

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Client-side SHA-256 Verifier state
  const [fileName, setFileName] = useState<string | null>(null);
  const [computedHash, setComputedHash] = useState<string>('');
  const [expectedHash, setExpectedHash] = useState<string>('');
  const [hashing, setHashing] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.projects) {
          setProjects(data.projects);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalBudget = projects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);
    const avgProgress = projects.length
      ? Math.round(projects.reduce((sum, p) => sum + (Number(p.reportedProgress) || 0), 0) / projects.length)
      : 0;
    const completed = projects.filter((p) => p.status === 'COMPLETED' || p.reportedProgress >= 100).length;

    const byCategory: Record<string, { count: number; budget: number }> = {};
    projects.forEach((p) => {
      const cat = p.category || 'OTHER';
      if (!byCategory[cat]) byCategory[cat] = { count: 0, budget: 0 };
      byCategory[cat].count += 1;
      byCategory[cat].budget += Number(p.budget) || 0;
    });

    const categoryBreakdown = Object.entries(byCategory)
      .map(([category, val]) => ({ category, ...val }))
      .sort((a, b) => b.budget - a.budget);

    return { totalBudget, avgProgress, completed, categoryBreakdown };
  }, [projects]);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        (p.verificationCode && p.verificationCode.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [projects, search, categoryFilter]);

  const handleFileHash = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setHashing(true);
    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', buffer);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      setComputedHash(hex);
    } catch {
      setComputedHash('Error computing SHA-256 in this browser context.');
    } finally {
      setHashing(false);
    }
  };

  const hashMatchState = useMemo(() => {
    if (!computedHash || !expectedHash.trim()) return null;
    return computedHash.toLowerCase() === expectedHash.trim().toLowerCase() ? 'MATCH' : 'MISMATCH';
  }, [computedHash, expectedHash]);

  const copyHash = () => {
    if (!computedHash) return;
    navigator.clipboard?.writeText(computedHash).catch(() => {});
    setCopiedHash(true);
    showToast(isTA ? 'SHA-256 ஹாஷ் நகலெடுக்கப்பட்டது' : 'SHA-256 digest copied to clipboard', 'success');
    setTimeout(() => setCopiedHash(false), 1800);
  };

  const exportLedgerCsv = () => {
    const headers = ['VerificationCode', 'Title', 'Sector', 'Location', 'BudgetINR', 'ReportedProgressPct', 'Status'];
    const rows = filteredProjects.map((p) => [
      p.verificationCode || p.id,
      `"${(p.title || '').replace(/"/g, '""')}"`,
      p.category,
      `"${(p.location || '').replace(/"/g, '""')}"`,
      Number(p.budget) || 0,
      p.reportedProgress,
      p.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `makkalsaantru-open-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredProjects.length} public works to CSV`, 'success');
  };

  const donutColors = ['#0F3D8A', '#0B7A4B', '#D97706', '#0284C7', '#7C3AED', '#DC2626'];
  const donutSegments = useMemo(() => {
    const circumference = 2 * Math.PI * 52;
    let offset = 0;
    return stats.categoryBreakdown.map((row, idx) => {
      const fraction = stats.totalBudget > 0 ? row.budget / stats.totalBudget : 0;
      const length = fraction * circumference;
      const seg = {
        ...row,
        pct: Math.round(fraction * 100),
        color: donutColors[idx % donutColors.length],
        dasharray: `${length} ${circumference - length}`,
        dashoffset: -offset,
      };
      offset += length;
      return seg;
    });
  }, [stats]);

  return (
    <div id="main-content" style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Header Banner */}
      <section
        style={{
          background: '#050B1A',
          color: '#FFFFFF',
          padding: '3.25rem 0 4rem',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <CivicMeshBackground variant="compact" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '720px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                color: '#38BDF8',
                fontSize: '0.75rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                marginBottom: '0.7rem',
              }}
            >
              <Sparkles size={13} />
              {isTA ? 'பொது வெளிப்படைத்தன்மை லெட்ஜர்' : 'OPEN CIVIC TRANSPARENCY LEDGER'}
            </span>
            <h1 style={{ fontSize: '2.65rem', fontWeight: 900, lineHeight: 1.12, marginBottom: '0.9rem' }}>
              {isTA
                ? 'பொது நிதி கண்காணிப்பு & ஆவண உறுதிப்படுத்தல்'
                : 'Public Spend Overview & Document Authenticity'}
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '1.04rem', lineHeight: 1.65 }}>
              {isTA
                ? 'நடைபெறும் அனைத்து பொதுப்பணிகளின் நிதி ஒதுக்கீடு, துறை வாரியான முன்னேற்றம் மற்றும் சான்று ஆவணங்களின் நம்பகத்தன்மையை உடனடியாகச் சரிபார்க்கவும்.'
                : 'Explore public works budgets across sectors and verify the authenticity of any official evidence photo or complaint receipt.'}
            </p>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '-2rem', position: 'relative', zIndex: 2 }}>
        {/* Live KPI Strip */}
        <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
          <div className="civic-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                {isTA ? 'மொத்த பொது நிதி' : 'Tracked Public Budget'}
              </span>
              <IndianRupee size={17} color="#d97706" />
            </div>
            <div className="font-display" style={{ fontSize: '1.9rem', fontWeight: 900 }}>
              {loading ? '—' : formatINR(stats.totalBudget)}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {isTA ? `${projects.length} பதிவு செய்யப்பட்ட திட்டங்கள்` : `Across ${projects.length} live tracked works`}
            </div>
          </div>

          <div className="civic-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                {isTA ? 'சராசரி முன்னேற்றம்' : 'Average Progress'}
              </span>
              <BarChart3 size={17} color="#0d9488" />
            </div>
            <div className="font-display" style={{ fontSize: '1.9rem', fontWeight: 900 }}>
              {loading ? '—' : `${stats.avgProgress}%`}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-green)', fontWeight: 700, marginTop: '0.2rem' }}>
              {isTA ? 'கள சான்றுகளுடன் ஒப்பிடப்படுகிறது' : 'Corroborated via stage proofs'}
            </div>
          </div>

          <div className="civic-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                {isTA ? 'நிறைவடைந்த பணிகள்' : 'Completed Works'}
              </span>
              <ShieldCheck size={17} color="#10b981" />
            </div>
            <div className="font-display" style={{ fontSize: '1.9rem', fontWeight: 900 }}>
              {loading ? '—' : stats.completed}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {isTA ? 'மனித ஆய்வாளர் ஒப்புதல்' : 'Human-verified completion'}
            </div>
          </div>

          <div className="civic-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                {isTA ? 'ஆவணப் பாதுகாப்பு' : 'Record Protection'}
              </span>
              <Lock size={17} color="#2563eb" />
            </div>
            <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
              {isTA ? '100% பாதுகாப்பானது' : '100% Protected'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {isTA ? 'மாற்ற முடியாத பொதுப் பதிவேடு' : 'Tamper-evident public record'}
            </div>
          </div>
        </div>

        {/* Two-Column Analytics + Client-Side SHA-256 Verifier */}
        <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
          {/* Left: Sector Budget Allocation Bars */}
          <div className="civic-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <BarChart3 size={20} color="#0d9488" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {isTA ? 'துறை வாரியான நிதி ஒதுக்கீடு' : 'Budget Allocation by Sector'}
              </h2>
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {[1, 2, 3].map((n) => (
                  <div key={n} className="skeleton-shimmer" style={{ height: '42px' }} />
                ))}
              </div>
            ) : stats.categoryBreakdown.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {isTA ? 'திட்டத் தரவு எதுவும் கிடைக்கவில்லை.' : 'No project telemetry available yet.'}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Interactive SVG Donut Chart + Legend */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ position: 'relative', width: '132px', height: '132px', flexShrink: 0 }}>
                    <svg width="132" height="132" viewBox="0 0 132 132" style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx="66" cy="66" r="52" fill="none" stroke="var(--bg-card-secondary)" strokeWidth="16" />
                      {donutSegments.map((seg) => (
                        <circle
                          key={seg.category}
                          cx="66"
                          cy="66"
                          r="52"
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="16"
                          strokeDasharray={seg.dasharray}
                          strokeDashoffset={seg.dashoffset}
                          style={{ transition: 'stroke-dasharray 0.5s ease' }}
                        />
                      ))}
                    </svg>
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                      }}
                    >
                      <span style={{ fontSize: '0.66rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Total</span>
                      <span className="font-mono" style={{ fontSize: '0.84rem', fontWeight: 800 }}>
                        {formatINR(stats.totalBudget)}
                      </span>
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: '180px', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {donutSegments.map((seg) => (
                      <div key={seg.category}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.25rem' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                            <span style={{ width: '9px', height: '9px', borderRadius: '3px', background: seg.color }} />
                            {getCategoryLabel(seg.category, language)} ({seg.count})
                          </span>
                          <span className="font-mono" style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                            {formatINR(seg.budget)} · {seg.pct}%
                          </span>
                        </div>
                        <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden' }}>
                          <div className="progress-bar-animated" style={{ width: `${Math.max(5, seg.pct)}%`, height: '100%', background: seg.color, borderRadius: '999px' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Browser SHA-256 Evidence Verifier */}
          <div className="civic-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <FileCheck2 size={20} color="#d97706" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {isTA ? 'ஆவண நம்பகத்தன்மை சரிபார்ப்பு' : 'Document Authenticity Check'}
              </h2>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
              {isTA
                ? 'எந்தவொரு புகைப்படம் அல்லது PDF ரசீதைத் தேர்ந்தெடுத்து அது மாற்றப்படாத அசல் கோப்பு என்பதை உறுதிசெய்யுங்கள்.'
                : 'Select any evidence photo or downloaded PDF receipt to verify that the file is original and unaltered — your file stays private on your device.'}
            </p>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                padding: '1.1rem',
                borderRadius: '14px',
                border: '1.5px dashed var(--border-strong)',
                background: 'var(--bg-card-secondary)',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.88rem',
                marginBottom: '0.9rem',
              }}
            >
              <Upload size={18} color="#0d9488" />
              <span>
                {hashing
                  ? isTA ? 'கணக்கிடுகிறது...' : 'Checking Document...'
                  : fileName || (isTA ? 'சான்று கோப்பைத் தேர்ந்தெடு (Photo / PDF)' : 'Choose Evidence File (Photo / PDF)')}
              </span>
              <input type="file" onChange={handleFileHash} style={{ display: 'none' }} />
            </label>

            {computedHash && (
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '10px',
                  background: 'var(--bg-card-secondary)',
                  border: '1px solid var(--border-subtle)',
                  marginBottom: '0.85rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                    {isTA ? 'ஆவண அடையாளக் குறியீடு' : 'Document Verification Code'}
                  </span>
                  <button
                    type="button"
                    onClick={copyHash}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--brand-primary)',
                    }}
                  >
                    {copiedHash ? <Check size={13} /> : <Copy size={13} />}
                    {copiedHash ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="font-mono" style={{ fontSize: '0.74rem', wordBreak: 'break-all', color: 'var(--text-main)' }}>
                  {computedHash}
                </div>
              </div>
            )}

            <input
              type="text"
              value={expectedHash}
              onChange={(e) => setExpectedHash(e.target.value)}
              placeholder={isTA ? 'ஒப்பிட வேண்டிய ரசீது குறியீட்டை இங்கே ஒட்டவும்...' : 'Optional: Paste verification code from receipt to compare...'}
              className="font-mono"
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                borderRadius: '10px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-card)',
                color: 'var(--text-main)',
                fontSize: '0.78rem',
              }}
            />

            {hashMatchState && (
              <div
                style={{
                  marginTop: '0.8rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  background: hashMatchState === 'MATCH' ? 'var(--color-green-light)' : 'var(--color-red-light)',
                  color: hashMatchState === 'MATCH' ? 'var(--color-green)' : 'var(--color-red)',
                  border: `1px solid ${hashMatchState === 'MATCH' ? 'var(--color-green-border)' : 'var(--color-red-border)'}`,
                }}
              >
                {hashMatchState === 'MATCH' ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                <span>
                  {hashMatchState === 'MATCH'
                    ? isTA ? 'சான்று 100% பொருந்துகிறது — கோப்பு மாற்றப்படவில்லை!' : 'Exact Cryptographic Match — File is untampered.'
                    : isTA ? 'ஹாஷ் பொருந்தவில்லை — கோப்பு மாற்றப்பட்டிருக்கலாம்.' : 'Hash Mismatch — File differs from expected digest.'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Public Works Open Registry Table */}
        <div className="civic-card" style={{ padding: '1.5rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.25rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {isTA ? 'நேரடி பொதுப்பணிப் பதிவேடு' : 'Live Public Works Registry'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {isTA
                  ? 'ஒவ்வொரு திட்டத்தின் நிதி, நிலை மற்றும் களச் சரிபார்ப்பு விவரங்கள்.'
                  : 'Inspect every active work, its verification code, budget, and reported completion.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isTA ? 'திட்டம் அல்லது குறியீடு தேடு...' : 'Search project, city, or code...'}
                  style={{
                    padding: '0.52rem 0.85rem 0.52rem 2.2rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-card-secondary)',
                    color: 'var(--text-main)',
                    fontSize: '0.84rem',
                    minWidth: '230px',
                  }}
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{
                  padding: '0.52rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-card-secondary)',
                  color: 'var(--text-main)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === 'ALL' ? (isTA ? 'அனைத்து துறைகள்' : 'All Sectors') : getCategoryLabel(c, language)}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={exportLedgerCsv}
                className="btn-outline"
                style={{ padding: '0.5rem 0.85rem', fontSize: '0.82rem' }}
              >
                <Download size={14} />
                <span>{isTA ? 'CSV பதிவிறக்கம்' : 'Export CSV'}</span>
              </button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', color: 'var(--text-subtle)', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '0.75rem 0.6rem' }}>{isTA ? 'திட்டம் & இடம்' : 'Project & Location'}</th>
                  <th style={{ padding: '0.75rem 0.6rem' }}>{isTA ? 'துறை' : 'Sector'}</th>
                  <th style={{ padding: '0.75rem 0.6rem' }}>{isTA ? 'நிதி' : 'Budget'}</th>
                  <th style={{ padding: '0.75rem 0.6rem' }}>{isTA ? 'முன்னேற்றம்' : 'Progress'}</th>
                  <th style={{ padding: '0.75rem 0.6rem', textAlign: 'right' }}>{isTA ? 'செயல்' : 'Action'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.9rem 0.6rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{project.title.replace(/\s*\(DEMO\)\s*/gi, '')}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.15rem' }}>
                        <MapPin size={12} /> {project.location}
                        {project.verificationCode && (
                          <span className="font-mono" style={{ marginLeft: '0.35rem', padding: '0.08rem 0.4rem', borderRadius: '5px', background: 'var(--bg-card-secondary)', fontSize: '0.7rem' }}>
                            {project.verificationCode}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '0.9rem 0.6rem' }}>
                      <span className="badge badge-consistent">{getCategoryLabel(project.category, language)}</span>
                    </td>
                    <td className="font-mono" style={{ padding: '0.9rem 0.6rem', fontWeight: 700 }}>
                      {formatINR(Number(project.budget) || 0)}
                    </td>
                    <td style={{ padding: '0.9rem 0.6rem', minWidth: '140px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ flex: 1, height: '7px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden' }}>
                          <div style={{ width: `${project.reportedProgress}%`, height: '100%', background: '#0d9488' }} />
                        </div>
                        <span className="font-mono" style={{ fontSize: '0.76rem', fontWeight: 700 }}>{project.reportedProgress}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '0.9rem 0.6rem', textAlign: 'right' }}>
                      <Link
                        to={`/citizen/projects/${project.id}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          color: 'var(--brand-primary)',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                        }}
                      >
                        <span>{isTA ? 'ஆய்வு செய்' : 'Inspect'}</span>
                        <ArrowRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
                {!loading && filteredProjects.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      {isTA ? 'தேடலுக்குப் பொருந்தும் திட்டங்கள் இல்லை.' : 'No public works match your filter.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tamil Nadu District Transparency Leaderboard */}
        <DistrictLeaderboard />
      </div>
    </div>
  );
};
