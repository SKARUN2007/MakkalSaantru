import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  WifiOff,
  Search,
  ArrowRight,
  ShieldCheck,
  FileCheck,
  Truck,
  Droplet,
  Sun,
  Building,
  School,
  QrCode,
  Navigation,
  Camera,
  Clock,
  FileText,
  LayoutGrid,
  Map as MapIcon,
} from 'lucide-react';
import { Project } from '../types';
import { cacheProjectsLocally, getCachedProjectsLocally, getAllPendingEvidence } from '../services/db';
import { useLanguage } from '../context/LanguageContext';
import { getCategoryLabel, getReportedStatusLabel, getTranslatedProject } from '../utils/projectTranslations';
import { PublicWorksMap } from '../components/PublicWorksMap';
import { CivicMeshBackground } from '../components/CivicMeshBackground';
import { useToast } from '../context/ToastContext';

export const CitizenDashboard: React.FC = () => {
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const isTA = language === 'TA';

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'LIST' | 'MAP'>('LIST');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);
  const [pendingCount, setPendingCount] = useState<number>(0);

  // Near-me GPS state
  const [userLat, setUserLat] = useState<number | null>(null);
  const [userLng, setUserLng] = useState<number | null>(null);
  const [locatingNear, setLocatingNear] = useState<boolean>(false);
  const [nearMeActive, setNearMeActive] = useState<boolean>(false);

  useEffect(() => {
    fetchProjects(selectedCategory);
    loadPendingCount();

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [selectedCategory]);

  const loadPendingCount = async () => {
    try {
      const items = await getAllPendingEvidence();
      const pending = items.filter((i) => i.syncStatus === 'PENDING_SYNC' || i.syncStatus === 'SYNC_FAILED');
      setPendingCount(pending.length);
    } catch {
      setPendingCount(0);
    }
  };

  const fetchProjects = async (category: string) => {
    setLoading(true);
    try {
      const query = category !== 'ALL' ? `?category=${category}` : '';
      const response = await fetch(`/api/projects${query}`);
      const data = await response.json();
      if (response.ok && data.projects) {
        setProjects(data.projects);
        await cacheProjectsLocally(data.projects);
      } else {
        throw new Error('Server returned non-ok status');
      }
    } catch {
      try {
        const cached = await getCachedProjectsLocally();
        setProjects(category !== 'ALL' ? cached.filter((p) => p.category === category) : cached);
      } catch {
        setProjects([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3;
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const dPhi = ((lat2 - lat1) * Math.PI) / 180;
    const dLambda = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  const handleVerifyNearMe = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'warning');
      return;
    }
    setLocatingNear(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLat(position.coords.latitude);
        setUserLng(position.coords.longitude);
        setNearMeActive(true);
        setLocatingNear(false);
        showToast('Sorted public works by distance from your location.', 'success');
      },
      () => {
        setLocatingNear(false);
        showToast('Location permission denied. Showing standard project list.', 'warning');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toUpperCase()) {
      case 'ROAD':
      case 'ROADS':
        return <Truck size={16} color="#2563eb" />;
      case 'WATER':
      case 'WATERWORKS':
        return <Droplet size={16} color="#0891b2" />;
      case 'STREETLIGHT':
      case 'STREETLIGHTS':
        return <Sun size={16} color="#d97706" />;
      case 'SANITATION':
        return <Building size={16} color="#059669" />;
      case 'PUBLIC_BUILDING':
      case 'BUILDINGS':
        return <School size={16} color="#7c3aed" />;
      default:
        return <Building size={16} color="#0d9488" />;
    }
  };

  const categories = [
    { label: t('cat_all'), value: 'ALL' },
    { label: t('cat_road'), value: 'ROAD' },
    { label: t('cat_water'), value: 'WATER' },
    { label: t('cat_streetlight'), value: 'STREETLIGHT' },
    { label: t('cat_sanitation'), value: 'SANITATION' },
    { label: t('cat_public_building'), value: 'PUBLIC_BUILDING' },
  ];

  const processedProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          (p.verificationCode && p.verificationCode.toLowerCase().includes(q))
        );
      })
      .map((p) => {
        let distanceMeters: number | null = null;
        if (userLat !== null && userLng !== null) {
          distanceMeters = calculateDistance(userLat, userLng, p.latitude, p.longitude);
        }
        return { ...p, distanceMeters };
      })
      .sort((a, b) => {
        if (nearMeActive && a.distanceMeters !== null && b.distanceMeters !== null) {
          return a.distanceMeters - b.distanceMeters;
        }
        return 0;
      });
  }, [projects, searchQuery, userLat, userLng, nearMeActive]);

  return (
    <div id="main-content" style={{ paddingBottom: '4rem', minHeight: '100vh' }}>
      {/* Clean Architectural Header */}
      <section
        style={{
          background: '#050B1A',
          color: '#FFFFFF',
          padding: '3.25rem 0 3.75rem',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <CivicMeshBackground variant="compact" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{ maxWidth: '640px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#38BDF8',
                  marginBottom: '0.65rem',
                }}
              >
                <ShieldCheck size={14} />
                {isTA ? 'பொதுமக்கள் சரிபார்ப்பு தளம்' : 'CITIZEN VERIFICATION WORKSPACE'}
              </span>
              <h1 style={{ fontSize: '2.45rem', fontWeight: 900, lineHeight: 1.12, marginBottom: '0.55rem' }}>
                {t('citizen_workspace_title')}
              </h1>
              <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.6 }}>
                {t('citizen_workspace_subtitle')}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleVerifyNearMe}
                className={nearMeActive ? 'btn-primary' : 'btn-secondary-glass'}
              >
                <Navigation size={16} />
                <span>{locatingNear ? t('locating') : nearMeActive ? t('sorted_by_distance') : t('near_me')}</span>
              </button>

              <Link to="/citizen/qr-resolve" className="btn-secondary-glass">
                <QrCode size={16} />
                <span>{isTA ? 'QR குறியீடு' : 'QR Lookup'}</span>
              </Link>

              <Link to="/citizen/report" className="btn-accent">
                <Camera size={16} />
                <span>{isTA ? 'புகார் பதிவு' : 'Report Issue'}</span>
              </Link>
            </div>
          </div>

          {/* Quick Utility Links Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.75rem' }}>
            <Link
              to="/citizen/submissions"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#e2e8f0',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              <FileCheck size={14} color="#5eead4" />
              <span>{isTA ? 'எனது சரிபார்ப்புகள்' : 'My Verifications'}</span>
            </Link>

            <Link
              to="/citizen/reports"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#e2e8f0',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              <FileText size={14} color="#fbbf24" />
              <span>{isTA ? 'எனது களப் புகார்கள்' : 'My Civic Reports'}</span>
            </Link>

            <Link
              to="/citizen/pending"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '10px',
                background: pendingCount > 0 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255,255,255,0.07)',
                border: `1px solid ${pendingCount > 0 ? 'rgba(245, 158, 11, 0.45)' : 'rgba(255,255,255,0.12)'}`,
                color: pendingCount > 0 ? '#fde68a' : '#e2e8f0',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              <Clock size={14} />
              <span>
                {isTA ? 'ஒத்திசைவு நிலுவை' : 'Offline Sync Queue'} ({pendingCount})
              </span>
            </Link>

            {isOffline && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.85rem',
                  borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.2)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                  color: '#fecaca',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                <WifiOff size={14} /> {isTA ? 'ஆஃப்லைன் நிலை (சேமிப்பு தரவு)' : 'Offline Mode (Cached Works)'}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Content: Search + Category Filters + Project Cards */}
      <div className="container" id="projects-list" style={{ marginTop: '2rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.75rem',
          }}
        >
          {/* Category Pills */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {categories.map((cat) => {
              const active = selectedCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setSelectedCategory(cat.value)}
                  style={{
                    padding: '0.48rem 0.95rem',
                    borderRadius: '999px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    border: active ? '1px solid var(--brand-primary)' : '1px solid var(--border-strong)',
                    background: active ? 'var(--brand-primary)' : 'var(--bg-card)',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Live Search Input + List/Map Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', minWidth: '220px', flex: '1 1 240px' }}>
              <Search size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTA ? 'திட்டம், ஊர் அல்லது குறியீடு தேடு...' : 'Filter by title, location, or code...'}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.9rem 0.55rem 2.35rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-card)',
                  color: 'var(--text-main)',
                  fontSize: '0.86rem',
                }}
              />
            </div>

            <div
              style={{
                display: 'inline-flex',
                padding: '3px',
                borderRadius: '10px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-card-secondary)',
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('LIST')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '7px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  background: viewMode === 'LIST' ? 'var(--bg-card)' : 'transparent',
                  color: viewMode === 'LIST' ? 'var(--text-main)' : 'var(--text-muted)',
                }}
              >
                <LayoutGrid size={14} /> {isTA ? 'பட்டியல்' : 'List'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('MAP')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '7px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  background: viewMode === 'MAP' ? 'var(--bg-card)' : 'transparent',
                  color: viewMode === 'MAP' ? 'var(--text-main)' : 'var(--text-muted)',
                }}
              >
                <MapIcon size={14} /> {isTA ? 'வரைபடம்' : 'Map'}
              </button>
            </div>
          </div>
        </div>

        {/* Projects Grid or Interactive Leaflet Map */}
        {loading ? (
          <div className="grid-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="civic-card">
                <div className="skeleton-shimmer" style={{ height: '170px' }} />
              </div>
            ))}
          </div>
        ) : processedProjects.length === 0 ? (
          <div className="civic-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem' }}>
              {isTA ? 'இந்தப் பிரிவில் திட்டங்கள் எதுவும் கிடைக்கவில்லை.' : 'No public works found matching your current filter.'}
            </p>
          </div>
        ) : viewMode === 'MAP' ? (
          <PublicWorksMap projects={processedProjects} height="500px" />
        ) : (
          <div className="grid-3">
            {processedProjects.map((project) => {
              const translated = getTranslatedProject(project, language);
              return (
                <div key={project.id} className="civic-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        padding: '0.26rem 0.65rem',
                        borderRadius: '999px',
                        background: 'var(--bg-card-secondary)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {getCategoryIcon(project.category)}
                      <span>{getCategoryLabel(project.category, language)}</span>
                    </span>

                    {project.distanceMeters !== null ? (
                      <span className="font-mono" style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
                        {project.distanceMeters < 1000
                          ? `${project.distanceMeters} m`
                          : `${(project.distanceMeters / 1000).toFixed(1)} km`}
                      </span>
                    ) : (
                      <span className="font-mono" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--brand-accent)' }}>
                        ₹{(Number(project.budget) / 100000).toFixed(1)} L
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 800, lineHeight: 1.3, marginBottom: '0.35rem' }}>
                      {translated.title}
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={13} color="#0d9488" />
                      <span>{translated.location}</span>
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{getReportedStatusLabel(project.reportedProgress, language)}</span>
                      <span className="font-mono" style={{ color: 'var(--brand-primary)' }}>{project.reportedProgress}%</span>
                    </div>
                    <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden' }}>
                      <div style={{ width: `${project.reportedProgress}%`, height: '100%', background: 'var(--brand-primary)' }} />
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: 'auto',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid var(--border-subtle)',
                      display: 'flex',
                      gap: '0.6rem',
                    }}
                  >
                    <Link to={`/citizen/projects/${project.id}`} className="btn-outline" style={{ flex: 1, padding: '0.52rem 0.75rem', fontSize: '0.82rem' }}>
                      {isTA ? 'விவரம்' : 'Details'}
                    </Link>
                    <Link to={`/citizen/projects/${project.id}/verify`} className="btn-primary" style={{ flex: 1, padding: '0.52rem 0.75rem', fontSize: '0.82rem' }}>
                      <span>{isTA ? 'சரிபார்' : 'Verify'}</span>
                      <ArrowRight size={14} />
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
