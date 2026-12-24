import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  MapPin,
  Lock,
  Camera,
  HardHat,
  Cpu,
  UserCheck,
  CheckCircle2,
  XCircle,
  FileCheck2,
  QrCode,
  ShieldCheck,
  LayoutGrid,
  Map as MapIcon,
  Play,
  Pause,
  SlidersHorizontal,
  Activity,
  Sparkles,
} from 'lucide-react';
import { Project } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getCategoryLabel, getTranslatedProject } from '../utils/projectTranslations';
import { PublicWorksMap } from '../components/PublicWorksMap';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { CivicMeshBackground } from '../components/CivicMeshBackground';

const formatINR = (amount: number) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
};

const TN_DISTRICTS = [
  { name: 'All Districts', ta: 'அனைத்து மாவட்டங்கள்', key: '' },
  { name: 'Chennai', ta: 'சென்னை', key: 'chennai' },
  { name: 'Trichy', ta: 'திருச்சி', key: 'trichy' },
  { name: 'Madurai', ta: 'மதுரை', key: 'madurai' },
  { name: 'Coimbatore', ta: 'கோயம்புத்தூர்', key: 'coimbatore' },
  { name: 'Thanjavur', ta: 'தஞ்சாவூர்', key: 'thanjavur' },
  { name: 'Salem', ta: 'சேலம்', key: 'salem' },
  { name: 'Kanyakumari', ta: 'கன்னியாகுமரி', key: 'kanyakumari' },
];

export const LandingPage: React.FC = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const isTA = language === 'TA';

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroTrackCode, setHeroTrackCode] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [viewMode, setViewMode] = useState<'LIST' | 'MAP'>('LIST');
  const [activeStep, setActiveStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [comparePos, setComparePos] = useState(52);

  useEffect(() => {
    let active = true;
    fetch('/api/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.projects) setProjects(data.projects);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, 4200);
    return () => clearInterval(id);
  }, [autoPlay]);

  const stats = useMemo(() => {
    const budget = projects.reduce((acc, p) => acc + (Number(p.budget) || 0), 0);
    const avg = projects.length
      ? Math.round(projects.reduce((acc, p) => acc + (Number(p.reportedProgress) || 0), 0) / projects.length)
      : 0;
    const budgetCr = budget > 0 ? budget / 10000000 : 4.85;

    const bySector: Record<string, { count: number; budget: number }> = {};
    projects.forEach((p) => {
      const key = p.category || 'OTHER';
      if (!bySector[key]) bySector[key] = { count: 0, budget: 0 };
      bySector[key].count += 1;
      bySector[key].budget += Number(p.budget) || 0;
    });

    const palette = ['#38BDF8', '#FBBF24', '#34D399', '#A78BFA', '#FB7185', '#60A5FA'];
    const circumference = 2 * Math.PI * 52;
    let offset = 0;
    const sectorSegments = Object.entries(bySector)
      .sort((a, b) => b[1].budget - a[1].budget)
      .map(([cat, val], idx) => {
        const frac = budget > 0 ? val.budget / budget : 0;
        const len = frac * circumference;
        const seg = {
          category: cat,
          count: val.count,
          budget: val.budget,
          pct: Math.round(frac * 100),
          color: palette[idx % palette.length],
          dasharray: `${len} ${circumference - len}`,
          dashoffset: -offset,
        };
        offset += len;
        return seg;
      });

    return { budget, budgetCr, avg, count: projects.length || 5, sectorSegments };
  }, [projects]);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (category !== 'ALL' && p.category !== category) return false;
        if (selectedDistrict && !p.location.toLowerCase().includes(selectedDistrict)) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          (p.verificationCode && p.verificationCode.toLowerCase().includes(q))
        );
      })
      .slice(0, 6);
  }, [projects, search, category, selectedDistrict]);

  const handleHeroTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroTrackCode.trim();
    if (!q) {
      navigate('/track');
      return;
    }
    navigate(`/track?code=${encodeURIComponent(q)}`);
  };

  const steps = [
    {
      num: '01',
      label: isTA ? 'ஒப்பந்ததாரர் ஆதாரம்' : 'Contractor Stage Proof',
      summary: isTA
        ? 'ஒவ்வொரு பணி நிலைக்கும் நேரடி புகைப்படம் மற்றும் கோரிக்கை.'
        : 'Contractors upload dated on-site photos for each completed stage.',
      icon: HardHat,
      badge: 'STAGE SUBMISSION',
      metricLabel: isTA ? 'ஆதாரப் பதிவு' : 'Site Evidence Record',
      metricValue: 'Stage 03 • Road Surface',
      confidence: 82,
      statusText: isTA ? 'தனிப்பட்ட சரிபார்ப்பு கட்டாயம்' : 'Requires independent field review',
      accent: '#FBBF24',
    },
    {
      num: '02',
      label: isTA ? 'பொதுமக்கள் சரிபார்ப்பு' : 'Citizen Ground Check',
      summary: isTA
        ? 'அருகிலுள்ள குடிமக்கள் புகைப்படம் மற்றும் இருப்பிடச் சான்று வழங்குகிறார்கள்.'
        : 'Nearby citizens confirm visible work on the ground with location photos.',
      icon: Camera,
      badge: 'GROUND PROOF',
      metricLabel: isTA ? 'இருப்பிடச் சரிபார்ப்பு' : 'Site Location Match',
      metricValue: '42m from project site',
      confidence: 91,
      statusText: isTA ? 'குறைந்த இணையத்திலும் செயல்படும்' : 'Works reliably even in low-network areas',
      accent: '#34D399',
    },
    {
      num: '03',
      label: isTA ? 'AI ஆதார ஒப்பீடு' : 'Smart Evidence Review',
      summary: isTA
        ? 'ஒப்பந்ததாரர் கோரிக்கையும் கள நிலவரமும் ஒப்பிடப்பட்டு முன்னுரிமை அளிக்கப்படும்.'
        : 'Automated comparison highlights mismatches for faster field review.',
      icon: Cpu,
      badge: 'PRIORITY REVIEW',
      metricLabel: isTA ? 'ஒத்திசைவு மதிப்பீடு' : 'Visual Match Score',
      metricValue: '94% Match • On Track',
      confidence: 94,
      statusText: isTA ? 'அதிகாரிகளின் முடிவுக்கு உதவும்' : 'Assists officials with clear review signals',
      accent: '#38BDF8',
    },
    {
      num: '04',
      label: isTA ? 'களப் பொறியாளர் ஒப்புதல்' : 'Official Engineer Sign-Off',
      summary: isTA
        ? 'அனைத்து ஆதாரங்களையும் ஆய்வு செய்து அதிகாரி இறுதி முடிவைப் பதிவு செய்கிறார்.'
        : 'Authorized field officials review all photos and record the final approval.',
      icon: UserCheck,
      badge: 'FINAL APPROVAL',
      metricLabel: isTA ? 'இறுதி நிலை' : 'Official Status',
      metricValue: 'Progress Verified & Signed',
      confidence: 100,
      statusText: isTA ? 'பொதுப் பதிவேட்டில் சேர்க்கப்பட்டது' : 'Published to the open public register',
      accent: '#34D399',
    },
  ];

  const currentStep = steps[activeStep];
  const StepIcon = currentStep.icon;

  return (
    <div id="main-content">
      {/* =====================================================================
          SECTION 1: MONUMENTAL DARK CINEMATIC TAMIL NADU HERO
          ===================================================================== */}
      <section
        style={{
          background: '#030712',
          color: '#FFFFFF',
          position: 'relative',
          overflow: 'hidden',
          padding: '4.75rem 0 4.25rem',
          borderBottom: '1px solid rgba(251, 191, 36, 0.24)',
        }}
      >
        <CivicMeshBackground variant="hero" image="/hero_bg.png" />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
              gap: '3rem',
              alignItems: 'center',
              marginBottom: '3.25rem',
            }}
          >
            {/* Left: Monumental Headline, Quick Track Bar & CTAs */}
            <div className="animate-in">
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.4rem 0.95rem',
                  borderRadius: '999px',
                  border: '1px solid rgba(251, 191, 36, 0.48)',
                  background: 'rgba(10, 18, 36, 0.75)',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  color: '#FDE68A',
                  letterSpacing: '0.05em',
                  marginBottom: '1.45rem',
                  backdropFilter: 'blur(12px)',
                  boxShadow: '0 0 24px rgba(251, 191, 36, 0.22)',
                }}
              >
                <span className="live-dot" />
                <span>தமிழ்நாடு • மக்கள் சான்று</span>
                <span style={{ opacity: 0.45 }}>|</span>
                <span style={{ color: '#38BDF8' }}>38 DISTRICTS LIVE</span>
              </div>

              <h1
                className="hero-headline font-display"
                style={{
                  fontSize: '4.35rem',
                  fontWeight: 700,
                  lineHeight: 1.02,
                  letterSpacing: '-0.04em',
                  marginBottom: '1.25rem',
                  color: '#FFFFFF',
                  textShadow: '0 6px 32px rgba(0, 0, 0, 0.65)',
                }}
              >
                {isTA ? 'பொது நிதி. பொதுப்பணி.' : 'Public Money. Public Work.'}
                <br />
                <span className="text-gradient-flow">
                  {isTA ? 'மக்கள் சான்று.' : 'Public Proof.'}
                </span>
              </h1>

              <p
                style={{
                  fontSize: '1.1rem',
                  lineHeight: 1.65,
                  color: '#CBD5E1',
                  maxWidth: '550px',
                  marginBottom: '1.75rem',
                }}
              >
                {isTA
                  ? 'தமிழ்நாட்டின் 38 மாவட்டங்களிலும் நடைபெறும் சாலை, குடிநீர், தெருவிளக்கு மற்றும் பள்ளிப் பணிகளை பொதுமக்கள் களப் புகைப்பட ஆதாரங்களுடன் நேரடியாகச் சரிபார்க்கும் தளம்.'
                  : 'Real-time civic transparency across Tamil Nadu. Every road, water pipeline, streetlight, and school project is verified on the ground by citizens and approved by field engineers.'}
              </p>

              {/* Glowing Quick-Track Bar right in the Hero */}
              <form
                onSubmit={handleHeroTrack}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  maxWidth: '530px',
                  background: 'rgba(8, 15, 32, 0.85)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  borderRadius: '14px',
                  padding: '0.38rem 0.38rem 0.38rem 0.95rem',
                  backdropFilter: 'blur(14px)',
                  boxShadow: '0 10px 30px -8px rgba(0, 0, 0, 0.6), 0 0 22px -6px rgba(56, 189, 248, 0.25)',
                  marginBottom: '1.5rem',
                }}
              >
                <Search size={17} color="#38BDF8" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  value={heroTrackCode}
                  onChange={(e) => setHeroTrackCode(e.target.value)}
                  placeholder={isTA ? 'குறியீடு (MS-ROAD-001) அல்லது திட்டம் தேடு...' : 'Track site code (MS-ROAD-001) or work name...'}
                  className="font-mono"
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    color: '#FFFFFF',
                    fontSize: '0.86rem',
                    outline: 'none',
                    boxShadow: 'none',
                  }}
                />
                <button type="submit" className="neon-gold-btn" style={{ padding: '0.56rem 1.05rem', fontSize: '0.84rem' }}>
                  <span>{isTA ? 'கண்காணி' : 'Track'}</span>
                  <ArrowRight size={15} />
                </button>
              </form>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <a href="#live-works" className="btn-primary" style={{ padding: '0.72rem 1.35rem' }}>
                  <ShieldCheck size={17} />
                  <span>{isTA ? 'பொதுப்பணிகளைப் பார்' : 'Explore Public Works'}</span>
                </a>
                <Link to="/citizen/report" className="btn-secondary-glass">
                  <Camera size={17} color="#FBBF24" />
                  <span>{isTA ? 'புகார் பதிவு' : 'Report Civic Issue'}</span>
                </Link>
                <Link to="/transparency" className="btn-secondary-glass">
                  <FileCheck2 size={17} color="#34D399" />
                  <span>{isTA ? 'வெளிப்படை லெட்ஜர்' : 'Open Ledger'}</span>
                </Link>
              </div>
            </div>

            {/* Right: 3D Floating Tamil Nadu Live Command Console */}
            <div
              className="animate-float"
              style={{
                background: 'rgba(8, 15, 32, 0.84)',
                border: '1px solid rgba(251, 191, 36, 0.38)',
                borderRadius: '22px',
                overflow: 'hidden',
                backdropFilter: 'blur(24px)',
                boxShadow: '0 32px 80px -16px rgba(0, 0, 0, 0.85), 0 0 42px -10px rgba(251, 191, 36, 0.25)',
              }}
            >
              <div style={{ position: 'relative', height: '154px', overflow: 'hidden', borderBottom: '1px solid rgba(251, 191, 36, 0.25)' }}>
                <img
                  src="/gov_hero_banner.jpg"
                  alt="Tamil Nadu Infrastructure Verification"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,7,18,0.18) 0%, rgba(8,15,32,0.92) 100%)' }} />
                <div style={{ position: 'absolute', top: '12px', left: '14px', right: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="font-mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: '#FDE68A', background: 'rgba(3,7,18,0.78)', padding: '0.22rem 0.6rem', borderRadius: '999px', border: '1px solid rgba(251,191,36,0.4)' }}>
                    TNGIS • TAMIL NADU LIVE
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: '#34D399', background: 'rgba(3,7,18,0.78)', padding: '0.22rem 0.6rem', borderRadius: '999px' }}>
                    ● VERIFYING
                  </span>
                </div>
                <div style={{ position: 'absolute', bottom: '10px', left: '14px', right: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#FFFFFF' }}>
                    {isTA ? 'நேரடி பொதுப்பணி கண்காணிப்பு' : 'Live Ground Verification Feed'}
                  </div>
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: '#38BDF8' }}>
                    {projects.length || 5} ACTIVE
                  </span>
                </div>
              </div>

              <div style={{ padding: '1.15rem 1.3rem 1.3rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
                  {(projects.length > 0 ? projects.slice(0, 3) : []).map((p) => {
                    const translated = getTranslatedProject(p, language);
                    return (
                      <Link
                        key={p.id}
                        to={`/citizen/projects/${p.id}`}
                        style={{
                          display: 'block',
                          padding: '0.75rem 0.9rem',
                          borderRadius: '12px',
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.09)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.32rem' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.84rem', color: '#F8FAFC', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {translated.title}
                          </span>
                          <span className="font-mono" style={{ fontSize: '0.74rem', fontWeight: 700, color: '#FBBF24', flexShrink: 0 }}>
                            {p.reportedProgress}%
                          </span>
                        </div>
                        <div style={{ height: '5px', borderRadius: '999px', background: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginBottom: '0.32rem' }}>
                          <div
                            className="progress-bar-animated"
                            style={{
                              width: `${p.reportedProgress}%`,
                              height: '100%',
                              background: 'linear-gradient(90deg, #38BDF8, #FBBF24)',
                              borderRadius: '999px',
                            }}
                          />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', color: '#94A3B8' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <MapPin size={11} color="#34D399" /> {translated.location}
                          </span>
                          <span className="font-mono">{formatINR(Number(p.budget) || 0)}</span>
                        </div>
                      </Link>
                    );
                  })}
                  {loading && [1, 2, 3].map((i) => <div key={i} className="skeleton-shimmer" style={{ height: '62px', opacity: 0.2 }} />)}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: '#94A3B8', paddingTop: '0.7rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ color: '#34D399', fontWeight: 600 }}>{isTA ? 'நேரடி களப் பதிவேடு' : 'Verified Public Records'}</span>
                  <Link to="/transparency" style={{ color: '#FBBF24', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    Open Ledger <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Animated 4-Column Neon Glass Telemetry Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '0.85rem' }}>
            {[
              { label: isTA ? 'ஒதுக்கப்பட்ட நிதி' : 'Tracked Public Budget', content: <AnimatedCounter value={stats.budgetCr} prefix="₹" suffix=" Cr" decimals={2} />, color: '#FBBF24' },
              { label: isTA ? 'செயலில் உள்ள பணிகள்' : 'Active Public Works', content: <AnimatedCounter value={stats.count} />, color: '#38BDF8' },
              { label: isTA ? 'சராசரி முன்னேற்றம்' : 'Avg. Reported Progress', content: <AnimatedCounter value={stats.avg} suffix="%" />, color: '#34D399' },
              { label: isTA ? 'கண்காணிக்கப்படும் மாவட்டங்கள்' : 'Districts Covered', content: <AnimatedCounter value={38} />, color: '#FDE68A' },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: 'rgba(8, 15, 32, 0.78)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '14px',
                  padding: '1.15rem 1.35rem',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem' }}>
                  {item.label}
                </div>
                <div className="font-display" style={{ fontSize: '1.7rem', fontWeight: 700, color: item.color }}>
                  {item.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: EXECUTIVE INTELLIGENCE BENTO (LIVE DONUT + BEFORE/AFTER SLIDER)
          ===================================================================== */}
      <section className="section" style={{ paddingBottom: '2.5rem' }}>
        <div className="container">
          <div style={{ marginBottom: '1.75rem' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--brand-accent)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
              {isTA ? 'நேரடித் தரவு & ஆதார ஒப்பீடு' : 'Live Telemetry & Visual Proof'}
            </div>
            <h2 style={{ fontSize: '2.15rem', fontWeight: 700 }}>
              {isTA ? 'துறை வாரியான நிதி & முன் → பின் சரிபார்ப்பு' : 'Sector Spend & Interactive Before → After Proof'}
            </h2>
          </div>

          <div className="grid-2" style={{ alignItems: 'stretch' }}>
            {/* Left: Live Sector Budget Donut + Activity Feed */}
            <div className="glass-3d-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '1rem' }}>
                  <Activity size={17} color="#38BDF8" />
                  <span>{isTA ? 'துறை வாரியான நிதி ஒதுக்கீடு' : 'Live Sector Allocation'}</span>
                </div>
                <Link to="/transparency" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-accent)' }}>
                  Full Ledger →
                </Link>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', width: '132px', height: '132px', flexShrink: 0 }}>
                  <svg width="132" height="132" viewBox="0 0 132 132" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="66" cy="66" r="52" fill="none" stroke="var(--bg-card-secondary)" strokeWidth="15" />
                    {stats.sectorSegments.map((seg) => (
                      <circle
                        key={seg.category}
                        cx="66"
                        cy="66"
                        r="52"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="15"
                        strokeDasharray={seg.dasharray}
                        strokeDashoffset={seg.dashoffset}
                      />
                    ))}
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '0.64rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Total</span>
                    <span className="font-mono" style={{ fontSize: '0.82rem', fontWeight: 800 }}>
                      {formatINR(stats.budget || 48500000)}
                    </span>
                  </div>
                </div>

                <div style={{ flex: 1, minWidth: '170px', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {stats.sectorSegments.slice(0, 4).map((seg) => (
                    <div key={seg.category} style={{ fontSize: '0.82rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: seg.color }} />
                          {getCategoryLabel(seg.category, language)}
                        </span>
                        <span className="font-mono" style={{ fontWeight: 700, color: seg.color }}>{seg.pct}%</span>
                      </div>
                      <div style={{ height: '5px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.max(6, seg.pct)}%`, height: '100%', background: seg.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Sparkles size={13} color="#FBBF24" /> {isTA ? 'நேரடிப் புதுப்பிப்பு' : 'Updated in real time'}
                </span>
                <Link to="/transparency" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
                  {isTA ? 'முழு பதிவேடு →' : 'View Full Ledger →'}
                </Link>
              </div>
            </div>

            {/* Right: Interactive Draggable Before -> After Proof Mini-Showcase */}
            <div className="glass-3d-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '1rem' }}>
                  <SlidersHorizontal size={16} color="#FBBF24" />
                  <span>{isTA ? 'முன் → பின் களச் சான்று ஒப்பீடு' : 'Interactive Before → After Proof'}</span>
                </div>
                <span className="badge badge-consistent">Drag Slider</span>
              </div>

              <div style={{ position: 'relative', height: '195px', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-strong)', userSelect: 'none' }}>
                <img src="/gov_hero_banner.jpg" alt="Completed Tamil Nadu Highway" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}>
                  <img src="/hero_bg.png" alt="Evening Highway Corridor" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'contrast(1.08) saturate(0.85)' }} />
                </div>
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${comparePos}%`, width: '2px', background: '#FBBF24', boxShadow: '0 0 12px #FBBF24', pointerEvents: 'none' }}>
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '32px', height: '32px', borderRadius: '50%', background: '#030712', border: '2px solid #FBBF24', color: '#FBBF24', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SlidersHorizontal size={14} />
                  </div>
                </div>
                <span style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(3,7,18,0.8)', color: '#FBBF24', padding: '0.2rem 0.55rem', borderRadius: '6px', fontSize: '0.68rem', fontWeight: 700 }}>STAGE CLAIM</span>
                <span style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(3,7,18,0.8)', color: '#34D399', padding: '0.2rem 0.55rem', borderRadius: '6px', fontSize: '0.68rem', fontWeight: 700 }}>GROUND PROOF</span>
                <input
                  type="range"
                  min={8}
                  max={92}
                  value={comparePos}
                  onChange={(e) => setComparePos(Number(e.target.value))}
                  aria-label="Drag to compare stage claim and ground proof"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'ew-resize' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#34D399', fontWeight: 600 }}>
                  <CheckCircle2 size={13} /> {isTA ? 'சரிபார்க்கப்பட்ட களப் படங்கள்' : 'Verified Site Photos'}
                </span>
                <Link to="/citizen/report" style={{ color: 'var(--brand-accent)', fontWeight: 700 }}>
                  Submit Ground Proof →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: PHOTOGRAPHIC TAMIL NADU OPERATIONS SHOWCASE
          ===================================================================== */}
      <section className="section" style={{ paddingTop: '2rem', paddingBottom: '2.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
                {isTA ? 'தமிழ்நாடு உள்கட்டமைப்பு' : 'Tamil Nadu Ground Operations'}
              </div>
              <h2 style={{ fontSize: '2.1rem', fontWeight: 700 }}>
                {isTA ? 'களத்தில் செயல்படும் வெளிப்படைத்தன்மை' : 'Built for Tamil Nadu’s Roads, Cities & Villages'}
              </h2>
            </div>
            <Link to="/authority/civic-map" style={{ color: 'var(--brand-accent)', fontWeight: 700, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              {isTA ? 'புவிசார் வரைபடத்தைத் திற' : 'Launch Civic GIS Map'} <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="grid-3">
            {[
              {
                img: '/hero_bg.png',
                tag: 'STATE HIGHWAYS',
                title: isTA ? 'நெடுஞ்சாலை & நகர்ப்புற சாலைகள்' : 'Highways & Urban Corridors',
                desc: isTA ? 'ஒப்பந்ததாரர் நிலைப் புகைப்படங்கள் & பொதுமக்கள் சரிபார்ப்பு.' : 'Stage-by-stage road base, surface & finishing proof.',
                to: '/citizen',
              },
              {
                img: '/inspection_hero.png',
                tag: 'FIELD INSPECTION',
                title: isTA ? 'களப் பொறியாளர் & குடிமக்கள் ஆய்வு' : 'On-Site Engineer & Citizen Proof',
                desc: isTA ? 'இருப்பிடச் சரிபார்ப்புடன் கூடிய நேரடி களப் புகைப்படங்கள்.' : 'Capture on-site photos even in low-network rural areas.',
                to: '/citizen/report',
              },
              {
                img: '/admin_hero.png',
                tag: 'PUBLIC LEDGER',
                title: isTA ? 'பொது நிதி & வெளிப்படை லெட்ஜர்' : 'Public Spend & Open Ledger',
                desc: isTA ? 'துறை வாரியான நிதிப் பயன்பாடு & திறந்த அறிக்கைகள்.' : 'Explore sector budgets and download open public reports.',
                to: '/transparency',
              },
            ].map((card) => (
              <Link key={card.to} to={card.to} className="showcase-photo-card">
                <img src={card.img} alt={card.title} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,7,18,0.12) 0%, rgba(3,7,18,0.68) 55%, rgba(3,7,18,0.95) 100%)' }} />
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <span className="font-mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: '#FBBF24', letterSpacing: '0.08em' }}>
                    {card.tag}
                  </span>
                  <h3 style={{ fontSize: '1.22rem', fontWeight: 700, color: '#FFFFFF', margin: '0.25rem 0 0.3rem' }}>
                    {card.title}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: '#CBD5E1', marginBottom: '0.7rem' }}>{card.desc}</p>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem', fontWeight: 700, color: '#38BDF8' }}>
                    Explore <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: LIVE PUBLIC WORKS EXPLORER + TAMIL NADU DISTRICT CHIPS
          ===================================================================== */}
      <section id="live-works" className="section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.35rem' }}>
                {isTA ? 'நேரடிப் பதிவேடு' : 'Live Tamil Nadu Registry'}
              </div>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 700 }}>
                {isTA ? 'செயல்பாட்டில் உள்ள பொதுப்பணிகள்' : 'Active Public Works'}
              </h2>
            </div>

            <div style={{ position: 'relative', minWidth: '250px', flex: '0 1 320px' }}>
              <Search size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isTA ? 'திட்டம் அல்லது ஊர் தேடு...' : 'Filter by title, city, or code...'}
                style={{ width: '100%', padding: '0.58rem 0.9rem 0.58rem 2.35rem', borderRadius: '10px', border: '1px solid var(--border-strong)', background: 'var(--bg-card)', color: 'var(--text-main)', fontSize: '0.86rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {TN_DISTRICTS.map((d) => {
              const active = selectedDistrict === d.key;
              return (
                <button
                  key={d.name}
                  type="button"
                  onClick={() => setSelectedDistrict(d.key)}
                  style={{
                    padding: '0.36rem 0.8rem',
                    borderRadius: '999px',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    border: active ? '1px solid #FBBF24' : '1px solid var(--border-subtle)',
                    background: active ? 'rgba(251, 191, 36, 0.18)' : 'var(--bg-card)',
                    color: active ? '#FBBF24' : 'var(--text-muted)',
                  }}
                >
                  {isTA ? d.ta : d.name}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.75rem' }}>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    style={{
                      padding: '0.42rem 0.85rem',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      border: active ? '1px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                      background: active ? 'var(--brand-primary)' : 'var(--bg-card)',
                      color: active ? '#030712' : 'var(--text-muted)',
                    }}
                  >
                    {cat === 'ALL' ? (isTA ? 'அனைத்தும்' : 'All Sectors') : getCategoryLabel(cat, language)}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'inline-flex', padding: '3px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'var(--bg-card-secondary)' }}>
              <button
                type="button"
                onClick={() => setViewMode('LIST')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.38rem 0.75rem', borderRadius: '7px', fontSize: '0.78rem', fontWeight: 600, background: viewMode === 'LIST' ? 'var(--bg-card)' : 'transparent', color: viewMode === 'LIST' ? 'var(--text-main)' : 'var(--text-muted)' }}
              >
                <LayoutGrid size={14} /> {isTA ? 'பட்டியல்' : 'List'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('MAP')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.38rem 0.75rem', borderRadius: '7px', fontSize: '0.78rem', fontWeight: 600, background: viewMode === 'MAP' ? 'var(--bg-card)' : 'transparent', color: viewMode === 'MAP' ? 'var(--text-main)' : 'var(--text-muted)' }}
              >
                <MapIcon size={14} /> {isTA ? 'வரைபடம்' : 'Map'}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid-3">
              {[1, 2, 3].map((i) => <div key={i} className="glass-3d-card" style={{ padding: '1.5rem' }}><div className="skeleton-shimmer" style={{ height: '165px' }} /></div>)}
            </div>
          ) : viewMode === 'MAP' ? (
            <PublicWorksMap projects={filteredProjects.length ? filteredProjects : projects} height="460px" />
          ) : filteredProjects.length === 0 ? (
            <div className="glass-3d-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                No active demo works matched that district filter yet.
              </p>
              <button type="button" onClick={() => { setSelectedDistrict(''); setCategory('ALL'); setSearch(''); }} className="btn-outline">
                Show All Tamil Nadu Works
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {filteredProjects.map((project) => {
                const translated = getTranslatedProject(project, language);
                return (
                  <div key={project.id} className="glass-3d-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="badge badge-consistent">{getCategoryLabel(project.category, language)}</span>
                      {project.verificationCode && (
                        <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--brand-accent)' }}>{project.verificationCode}</span>
                      )}
                    </div>

                    <div>
                      <h3 style={{ fontSize: '1.08rem', fontWeight: 700, lineHeight: 1.35, marginBottom: '0.35rem' }}>{translated.title}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        <MapPin size={13} color="#34D399" /> <span>{translated.location}</span>
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.35rem' }}>
                        <span className="font-mono" style={{ fontWeight: 600 }}>{formatINR(Number(project.budget) || 0)}</span>
                        <span className="font-mono" style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>{project.reportedProgress}%</span>
                      </div>
                      <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden' }}>
                        <div className="progress-bar-animated" style={{ width: `${project.reportedProgress}%`, height: '100%', background: 'linear-gradient(90deg, #38BDF8, #FBBF24)', borderRadius: '999px' }} />
                      </div>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Link to={`/citizen/projects/${project.id}`} style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                        {isTA ? 'விவரங்கள்' : 'Details'}
                      </Link>
                      <Link to={`/citizen/projects/${project.id}/verify`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.84rem', fontWeight: 700, color: 'var(--brand-accent)' }}>
                        <span>{isTA ? 'சான்றளி' : 'Verify'}</span> <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: INTERACTIVE AUTO-PLAYING 4-STEP VERIFICATION ENGINE
          ===================================================================== */}
      <section className="section section-subtle">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.25rem' }}>
            <div style={{ maxWidth: '620px' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--brand-accent)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.35rem' }}>
                {isTA ? 'எப்படி செயல்படுகிறது' : 'Three-Source Verification Engine'}
              </div>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 700 }}>
                {isTA ? 'நான்கு நிலை ஆதாரச் சங்கிலி' : 'Four Steps from Claim to Proof'}
              </h2>
            </div>

            <button type="button" onClick={() => setAutoPlay((v) => !v)} className="btn-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}>
              {autoPlay ? <Pause size={14} /> : <Play size={14} />}
              <span>{autoPlay ? 'Pause Simulation' : 'Auto-Play Simulation'}</span>
            </button>
          </div>

          <div className="grid-2" style={{ alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {steps.map((s, idx) => {
                const active = idx === activeStep;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => { setAutoPlay(false); setActiveStep(idx); }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      padding: '1.1rem 1.25rem',
                      borderRadius: '14px',
                      textAlign: 'left',
                      background: active ? 'var(--bg-card)' : 'transparent',
                      border: active ? `1px solid ${s.accent}` : '1px solid transparent',
                      boxShadow: active ? 'var(--shadow-md)' : 'none',
                      color: 'var(--text-main)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: active ? s.accent : 'var(--text-subtle)', paddingTop: '0.15rem' }}>
                      {s.num}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.2rem' }}>{s.label}</div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{s.summary}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              key={currentStep.num}
              className="animate-in glass-3d-card"
              style={{
                background: 'rgba(5, 11, 26, 0.9)',
                color: '#FFFFFF',
                padding: '2.1rem',
                border: `1px solid ${currentStep.accent}55`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <span className="font-mono" style={{ fontSize: '0.7rem', fontWeight: 700, color: currentStep.accent, background: 'rgba(255,255,255,0.08)', padding: '0.28rem 0.65rem', borderRadius: '999px' }}>
                  {currentStep.badge}
                </span>
                <span className="font-mono" style={{ fontSize: '0.75rem', color: '#94A3B8' }}>STEP {currentStep.num} / 04</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '1.5rem' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: 'rgba(255,255,255,0.08)', color: currentStep.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <StepIcon size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#FFFFFF' }}>{currentStep.label}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#94A3B8', marginTop: '0.15rem' }}>{currentStep.summary}</p>
                </div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', padding: '1rem 1.15rem', marginBottom: '1.15rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94A3B8', marginBottom: '0.35rem' }}>
                  <span>{currentStep.metricLabel}</span>
                  <span className="font-mono" style={{ color: currentStep.accent }}>{currentStep.confidence}%</span>
                </div>
                <div className="font-mono" style={{ fontSize: '0.92rem', fontWeight: 600, color: '#F8FAFC', marginBottom: '0.65rem' }}>
                  {currentStep.metricValue}
                </div>
                <div style={{ height: '6px', borderRadius: '999px', background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                  <div className="progress-bar-animated" style={{ width: `${currentStep.confidence}%`, height: '100%', background: currentStep.accent }} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: '#34D399', fontWeight: 600 }}>
                <CheckCircle2 size={15} />
                <span>{currentStep.statusText}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: PARADIGM SHIFT, 4-ROLE WORKSPACES & FINAL CTA BANNER
          ===================================================================== */}
      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
            <div className="glass-3d-card" style={{ padding: '1.75rem', borderColor: 'var(--color-red-border)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-red)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.45rem' }}>
                Legacy Paper Reporting
              </div>
              <h3 style={{ fontSize: '1.22rem', fontWeight: 700, marginBottom: '0.9rem' }}>Static & Siloed Portals</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                {[
                  'Self-reported percentage claims without verifiable site photos',
                  'Defects discovered months later after full payment release',
                  'Complaints trapped inside isolated department silos',
                ].map((line, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <XCircle size={15} color="#F87171" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-3d-card" style={{ padding: '1.75rem', borderColor: 'var(--color-green-border)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-green)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.45rem' }}>
                MakkalSaantru Model
              </div>
              <h3 style={{ fontSize: '1.22rem', fontWeight: 700, marginBottom: '0.9rem' }}>Three-Source Ground Intelligence</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {[
                  'Stage-by-stage contractor photos corroborated by nearby citizens',
                  'AI flags visual/GPS mismatches early while crews are on site',
                  'Verified Before → After photos & official engineer sign-off',
                ].map((line, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <CheckCircle2 size={15} color="#34D399" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid-4" style={{ marginBottom: '3rem' }}>
            {[
              { title: isTA ? 'பொதுமக்கள்' : 'Citizen', sub: isTA ? 'சரிபார்ப்பு & புகார்' : 'Verify & report', to: '/citizen', icon: ShieldCheck, color: '#34D399' },
              { title: isTA ? 'ஒப்பந்ததாரர்' : 'Contractor', sub: isTA ? 'பணி நிலைப் பதிவேற்றம்' : 'Upload stage proof', to: '/contractor', icon: HardHat, color: '#FBBF24' },
              { title: isTA ? 'ஆய்வாளர்' : 'Inspector', sub: isTA ? 'தணிக்கை & பாதை' : 'Triage & field routes', to: '/authority', icon: UserCheck, color: '#38BDF8' },
              { title: isTA ? 'நிர்வாகம்' : 'Administration', sub: isTA ? 'தணிக்கை & மேற்பார்வை' : 'Audit & oversight', to: '/admin/security', icon: Lock, color: '#A78BFA' },
            ].map((portal) => {
              const Icon = portal.icon;
              return (
                <Link key={portal.to} to={portal.to} className="glass-3d-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.2rem 1.3rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: `${portal.color}1f`, color: portal.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{portal.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{portal.sub}</div>
                    </div>
                  </div>
                  <ArrowRight size={15} style={{ color: portal.color }} />
                </Link>
              );
            })}
          </div>

          {/* Closing Dramatic Action Banner */}
          <div
            className="glass-3d-card"
            style={{
              padding: '2.5rem 2rem',
              textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(10, 22, 48, 0.92) 0%, rgba(15, 61, 138, 0.42) 55%, rgba(217, 119, 6, 0.24) 100%)',
              borderColor: 'rgba(251, 191, 36, 0.35)',
            }}
          >
            <h2 style={{ fontSize: '2rem', fontWeight: 700, color: '#FFFFFF', margin: '0 0 0.7rem' }}>
              {isTA ? 'உங்கள் பகுதி பொதுப்பணியை இன்றே சரிபார்க்கவும்' : 'Ready to Verify Public Works in Tamil Nadu?'}
            </h2>
            <p style={{ color: '#CBD5E1', maxWidth: '560px', margin: '0 auto 1.6rem', fontSize: '0.96rem' }}>
              {isTA
                ? 'புகைப்படச் சான்று சமர்ப்பிக்கவும், வெளிப்படை லெட்ஜரை ஆய்வு செய்யவும் அல்லது உங்கள் பணியிடத்தில் உள்நுழையவும்.'
                : 'Inspect active works on the map, review public spend in the open ledger, or sign in to your workspace.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
              <Link to="/citizen" className="neon-gold-btn">
                <ShieldCheck size={17} /> {isTA ? 'பொதுப்பணி சரிபார்ப்பு' : 'Start Verifying'}
              </Link>
              <Link to="/login" className="btn-secondary-glass btn-lg">
                <QrCode size={17} color="#38BDF8" /> {isTA ? 'உள்நுழைவு' : 'Sign In to Portal'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
