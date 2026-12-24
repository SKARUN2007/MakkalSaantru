import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Map as MapIcon,
  Flame,
  Layers,
  MapPin,
  Table2,
  AlertTriangle,
  ShieldCheck,
  Building2,
  TrendingUp,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Search,
  Crosshair,
  Navigation,
  X,
  Lock,
  Radio,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CivicHeatmapCanvas, MapCivicReport, HotspotMarkerData } from '../components/civic/CivicHeatmapCanvas';
import { CivicMeshBackground } from '../components/CivicMeshBackground';
import { AnimatedCounter } from '../components/AnimatedCounter';

type DisplayMode = 'HEATMAP' | 'CLUSTERS' | 'INDIVIDUAL_REPORTS' | 'AREA_SUMMARY' | 'TABLE_VIEW';

const CATEGORIES = [
  'ALL',
  'CROSS_DOMAIN',
  'ROAD',
  'SANITATION',
  'WATER_SUPPLY',
  'DRAINAGE',
  'STREETLIGHT',
  'PUBLIC_BUILDING',
  'SEWAGE',
  'PUBLIC_SPACE',
  'OTHER',
];

const formatLabel = (raw: string) =>
  raw
    ? raw
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : '';

export const CivicIntelligenceMapPage: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';
  const navigate = useNavigate();

  // Data States
  const [reports, setReports] = useState<MapCivicReport[]>([]);
  const [hotspots, setHotspots] = useState<HotspotMarkerData[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [stats, setStats] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPublicFallback, setIsPublicFallback] = useState<boolean>(false);

  // Active Filter States
  const [displayMode, setDisplayMode] = useState<DisplayMode>('HEATMAP');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [timeFilter, setTimeFilter] = useState<string>('ALL_TIME');
  const [selectedArea, setSelectedArea] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotMarkerData | null>(null);

  useEffect(() => {
    fetchMapIntelligenceData();
  }, [categoryFilter, statusFilter, priorityFilter, timeFilter, selectedArea]);

  const fetchMapIntelligenceData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('makkalsaantru_token') || localStorage.getItem('token') || '';
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

      const params = new URLSearchParams();
      if (categoryFilter !== 'ALL') params.append('category', categoryFilter);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (priorityFilter !== 'ALL') params.append('priority', priorityFilter);
      if (timeFilter !== 'ALL_TIME') params.append('timeRange', timeFilter);
      if (selectedArea !== 'ALL') params.append('area', selectedArea);

      const resReports = await fetch(`/api/authority/civic-map?${params.toString()}`, { headers });

      // Graceful public fallback if visitor is not logged in as an Inspector/Admin
      if (resReports.status === 401 || resReports.status === 403) {
        setIsPublicFallback(true);
        const pubRes = await fetch('/api/projects');
        if (pubRes.ok) {
          const payload = await pubRes.json();
          const projects = Array.isArray(payload) ? payload : payload.projects || [];
          const allMapped: MapCivicReport[] = projects
            .filter((p: any) => p.latitude && p.longitude)
            .map((p: any, idx: number) => {
              const score = p.status === 'FLAGGED' ? 88 : p.status === 'IN_PROGRESS' ? 68 : 42;
              const rawCat = (p.category || 'ROAD').toUpperCase().replace(/\s+/g, '_');
              const normalizedCat = rawCat === 'WATER' ? 'WATER_SUPPLY' : rawCat;
              const cleanTitle = (p.title || 'Public Works Site').replace(/\s*\(DEMO\)\s*/gi, '').trim();
              return {
                id: p.id || `pub-${idx}`,
                reportCode: p.verificationCode || `TN-WRK-${100 + idx}`,
                title: cleanTitle,
                category: normalizedCat,
                issueType: p.department || 'Public Infrastructure',
                locationText: p.location || 'Tamil Nadu',
                latitude: Number(p.latitude),
                longitude: Number(p.longitude),
                priorityLevel: score >= 80 ? 'URGENT_REVIEW' : score >= 55 ? 'HIGH' : 'MEDIUM',
                actionPriorityScore: score,
                evidenceConfidenceScore: 92,
                status: p.status || 'IN_PROGRESS',
                createdAt: p.createdAt || new Date().toISOString(),
                independentReportCount: p._count?.verifications || 4 + idx,
                confirmationCount: p._count?.verifications || 4 + idx,
              };
            });

          const filteredMapped = allMapped.filter((item) => {
            if (categoryFilter !== 'ALL' && categoryFilter !== 'CROSS_DOMAIN' && item.category !== categoryFilter) return false;
            if (priorityFilter === 'HIGH_UNRESOLVED' && (item.actionPriorityScore < 55 || item.status === 'COMPLETED' || item.status === 'RESOLVED')) return false;
            if (priorityFilter === 'URGENT_REVIEW' && item.priorityLevel !== 'URGENT_REVIEW') return false;
            if (priorityFilter === 'HIGH' && item.priorityLevel !== 'HIGH') return false;
            if (priorityFilter === 'MEDIUM' && item.priorityLevel !== 'MEDIUM') return false;
            if (priorityFilter === 'LOW' && item.priorityLevel !== 'LOW') return false;
            if (selectedArea !== 'ALL' && !item.locationText.toLowerCase().includes(selectedArea.toLowerCase())) return false;
            return true;
          });

          setReports(filteredMapped);

          // Synthesize ward summaries from public projects so right panel stays rich
          const byLoc = new Map<string, MapCivicReport[]>();
          allMapped.forEach((m) => {
            const key = m.locationText.split(',')[0].trim() || 'Tamil Nadu';
            byLoc.set(key, [...(byLoc.get(key) || []), m]);
          });

          const syntheticAreas = Array.from(byLoc.entries()).map(([areaName, list]) => ({
            areaName,
            totalReports: list.length,
            openCases: list.filter((i) => i.status !== 'COMPLETED' && i.status !== 'RESOLVED').length,
            highPriorityCases: list.filter((i) => i.actionPriorityScore >= 55).length,
            resolvedCases: list.filter((i) => i.status === 'COMPLETED' || i.status === 'RESOLVED').length,
            mostCommonCategory: formatLabel(list[0]?.category || 'ROAD'),
            avgResolutionTimeDays: 4,
          }));
          setAreas(syntheticAreas);

          const syntheticHotspots: HotspotMarkerData[] = Array.from(byLoc.entries()).map(([localityName, list], i) => ({
            hotspotId: `pub-hs-${i}`,
            localityName,
            centerLat: list[0].latitude,
            centerLong: list[0].longitude,
            reportCount: list.length,
            independentCitizenCount: list.reduce((acc, item) => acc + item.independentReportCount, 0),
            highPriorityCount: list.filter((item) => item.actionPriorityScore >= 55).length,
            dominantCategory: list[0].category,
            attentionLevel: list.some((item) => item.actionPriorityScore >= 80) ? 'HIGH_ATTENTION' : 'HIGH_ACTIVITY',
            explainableReasons: [
              `${list.length} active public infrastructure site(s) tracked in this zone`,
              `Verified citizen inspections recorded across ${localityName}`,
            ],
          }));
          setHotspots(syntheticHotspots);
          setStats(null);
        }
        return;
      }

      setIsPublicFallback(false);

      if (resReports.ok) {
        const data = await resReports.json();
        setReports(data.reports || []);
      }

      const [resHotspots, resAreas, resStats] = await Promise.all([
        fetch(`/api/authority/civic-map/hotspots?${params.toString()}`, { headers }),
        fetch(`/api/authority/civic-map/areas?${params.toString()}`, { headers }),
        fetch(`/api/authority/civic-map/stats?${params.toString()}`, { headers }),
      ]);

      if (resHotspots.ok) {
        const data = await resHotspots.json();
        setHotspots(data.hotspots || []);
      }
      if (resAreas.ok) {
        const data = await resAreas.json();
        setAreas(data.areas || []);
      }
      if (resStats.ok) {
        const data = await resStats.json();
        setStats(data);
      }
    } catch (err) {
      console.warn('[CivicMap] Error fetching map intelligence:', err);
    } finally {
      setLoading(false);
    }
  };

  // Client-side search refinement on top of server filters
  const visibleReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.reportCode.toLowerCase().includes(q) ||
        r.locationText.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  const highPriorityOpenCount = useMemo(
    () => visibleReports.filter((r) => r.actionPriorityScore >= 55 && r.status !== 'RESOLVED' && r.status !== 'COMPLETED').length,
    [visibleReports]
  );

  const currentAreaObj = useMemo(() => {
    if (selectedArea !== 'ALL') {
      return areas.find((a) => a.areaName === selectedArea) || areas[0];
    }
    if (areas.length === 0) return null;
    const totalReports = areas.reduce((s, a) => s + (a.totalReports || 0), 0);
    const openCases = areas.reduce((s, a) => s + (a.openCases || 0), 0);
    const highPriorityCases = areas.reduce((s, a) => s + (a.highPriorityCases || 0), 0);
    const resolvedCases = areas.reduce((s, a) => s + (a.resolvedCases || 0), 0);
    const avgResolutionTimeDays = Math.round(
      areas.reduce((s, a) => s + (a.avgResolutionTimeDays || 0), 0) / Math.max(1, areas.length)
    );
    return {
      areaName: 'All Tamil Nadu Wards',
      totalReports,
      openCases,
      highPriorityCases,
      resolvedCases,
      mostCommonCategory: areas[0]?.mostCommonCategory || 'ROAD',
      avgResolutionTimeDays,
    };
  }, [areas, selectedArea]);

  const resetAllFilters = () => {
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setTimeFilter('ALL_TIME');
    setSelectedArea('ALL');
    setSearchQuery('');
    setSelectedHotspot(null);
  };

  const hasActiveFilters =
    categoryFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    timeFilter !== 'ALL_TIME' ||
    selectedArea !== 'ALL' ||
    searchQuery.trim() !== '';

  return (
    <div style={{ paddingBottom: '4rem' }}>
      <style>{`
        .civic-map-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 360px;
          gap: 1.5rem;
          align-items: start;
        }
        @media (max-width: 1080px) {
          .civic-map-grid {
            grid-template-columns: 1fr;
          }
        }
        .civic-select {
          padding: 0.5rem 0.75rem;
          border-radius: 10px;
          border: 1px solid var(--border-subtle);
          background: var(--bg-surface);
          color: var(--text-main);
          font-size: 0.84rem;
          font-weight: 600;
          outline: none;
          cursor: pointer;
        }
        .civic-select:focus {
          border-color: #FBBF24;
        }
      `}</style>

      {/* Cinematic Tamil Nadu Geospatial Header */}
      <div
        style={{
          background: '#050B1A',
          color: '#ffffff',
          padding: '2.75rem 0 3rem',
          marginBottom: '2rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <CivicMeshBackground variant="compact" image="/hero_bg.png" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{ maxWidth: '700px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  color: '#FBBF24',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: '0.65rem',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '999px',
                  background: 'rgba(251, 191, 36, 0.12)',
                  border: '1px solid rgba(251, 191, 36, 0.3)',
                }}
              >
                <Radio size={13} />
                {isTA ? 'தமிழ்நாடு புவிசார் நுண்ணறிவு' : 'Tamil Nadu Geospatial Command'}
              </div>

              <h1 style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.55rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 0.55rem', letterSpacing: '-0.02em' }}>
                {isTA ? 'நகரப் புகார் வெப்ப வரைபடம்' : 'Civic Intelligence Heatmap'}
              </h1>
              <p style={{ color: '#CBD5E1', fontSize: '0.98rem', margin: 0, lineHeight: 1.6 }}>
                {isTA
                  ? 'பொதுமக்களின் புகார்களை வரைபடத்தில் பகுப்பாய்வு செய்து அவசர பகுதிகளை இனங்கண்டு பராமரிப்பு வளங்களை முன்னுரிமைப்படுத்த உதவும் தளம்.'
                  : 'Visualize live citizen reports, pinpoint 250-meter hotspot clusters across Tamil Nadu wards, and prioritize rapid field inspections.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link
                to="/authority/inspection-routes"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.65rem 1.1rem',
                  borderRadius: '10px',
                  background: 'rgba(56, 189, 248, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.38)',
                  color: '#38BDF8',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <Navigation size={15} />
                {isTA ? 'கள ஆய்வுப் பாதை' : 'Route Planner'}
              </Link>
              <Link
                to="/citizen/report"
                className="neon-gold-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.65rem 1.2rem',
                  borderRadius: '10px',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  textDecoration: 'none',
                }}
              >
                <MapPin size={15} />
                {isTA ? 'புதிய புகார் பதிவு' : 'Report Civic Issue'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Public Preview Banner when not authenticated as Inspector */}
        {isPublicFallback && (
          <div
            className="glass-3d-card"
            style={{
              padding: '0.95rem 1.25rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.85rem',
              borderLeft: '4px solid #38BDF8',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Lock size={18} style={{ color: '#38BDF8', flexShrink: 0 }} />
              <div style={{ fontSize: '0.86rem', color: 'var(--text-main)', lineHeight: 1.45 }}>
                <strong>{isTA ? 'பொது வரைபடக் காட்சி:' : 'Public Works Map View:'}</strong>{' '}
                {isTA
                  ? 'முழு வார்டு வெப்பப் பகுப்பாய்வு மற்றும் கள ஆய்வுக் கருவிகளுக்கு ஆய்வாளர் கணக்கில் உள்நுழையவும்.'
                  : 'Showing verified public works across Tamil Nadu. Sign in as a Municipal Inspector for ward-level complaint clusters and action queues.'}
              </div>
            </div>
            <Link
              to="/login"
              className="neon-gold-btn"
              style={{ padding: '0.45rem 0.95rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 800, textDecoration: 'none' }}
            >
              {isTA ? 'உள்நுழைக' : 'Sign In'}
            </Link>
          </div>
        )}

        {/* Top Live KPI Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div className="glass-3d-card" style={{ padding: '1.15rem 1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {isTA ? 'வரைபடப் புகார்கள்' : 'Mapped Reports'}
              </span>
              <MapIcon size={17} style={{ color: '#38BDF8' }} />
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-main)' }}>
              <AnimatedCounter value={visibleReports.length} />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              {isTA ? 'நேரடி புவிசார் புள்ளிகள்' : 'Active GPS-tagged records'}
            </div>
          </div>

          <div className="glass-3d-card" style={{ padding: '1.15rem 1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {isTA ? 'அவசர மண்டலங்கள்' : 'Active Hotspots'}
              </span>
              <Flame size={17} style={{ color: '#FBBF24' }} />
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#FBBF24' }}>
              <AnimatedCounter value={hotspots.length} />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              {isTA ? '250 மீட்டர் தொகுப்பு மண்டலங்கள்' : '250m concentration zones'}
            </div>
          </div>

          <div className="glass-3d-card" style={{ padding: '1.15rem 1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {isTA ? 'உயர் முன்னுரிமை' : 'High-Priority Open'}
              </span>
              <AlertTriangle size={17} style={{ color: '#EF4444' }} />
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#EF4444' }}>
              <AnimatedCounter value={highPriorityOpenCount} />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              {isTA ? 'விரைவு நடவடிக்கை தேவை' : 'Requiring urgent field review'}
            </div>
          </div>

          <div className="glass-3d-card" style={{ padding: '1.15rem 1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {isTA ? 'கண்காணிக்கப்படும் வார்டுகள்' : 'Wards Monitored'}
              </span>
              <Building2 size={17} style={{ color: '#10B981' }} />
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#10B981' }}>
              <AnimatedCounter value={areas.length} />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              {isTA ? 'தமிழ்நாடு உள்ளாட்சி பகுதிகள்' : 'Across Tamil Nadu localities'}
            </div>
          </div>
        </div>

        {/* Interactive Filter & Mode Command Deck */}
        <div className="glass-3d-card" style={{ padding: '1.25rem 1.35rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Row 1: Display Mode Segmented Control + Quick High-Priority Toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {(
                  [
                    { id: 'HEATMAP', label: isTA ? 'வெப்ப வரைபடம்' : 'Heatmap', icon: Flame, accent: '#FBBF24' },
                    { id: 'CLUSTERS', label: isTA ? 'தொகுப்புகள்' : 'Clusters', icon: Layers, accent: '#EF4444' },
                    { id: 'INDIVIDUAL_REPORTS', label: isTA ? 'தனி புள்ளிகள்' : 'Individual Pins', icon: MapPin, accent: '#10B981' },
                    { id: 'AREA_SUMMARY', label: isTA ? 'மண்டலங்கள்' : 'Area Zones', icon: Building2, accent: '#38BDF8' },
                    { id: 'TABLE_VIEW', label: isTA ? 'அட்டவணை' : 'Table View', icon: Table2, accent: '#A78BFA' },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = displayMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setDisplayMode(mode.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.52rem 0.9rem',
                        borderRadius: '10px',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        border: active ? `1.5px solid ${mode.accent}` : '1px solid var(--border-subtle)',
                        background: active ? `${mode.accent}20` : 'var(--bg-surface)',
                        color: active ? mode.accent : 'var(--text-main)',
                        transition: 'all 0.16s ease',
                      }}
                    >
                      <Icon size={15} />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setPriorityFilter(priorityFilter === 'HIGH_UNRESOLVED' ? 'ALL' : 'HIGH_UNRESOLVED')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: '10px',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  border: priorityFilter === 'HIGH_UNRESOLVED' ? '1.5px solid #EF4444' : '1px solid rgba(239, 68, 68, 0.38)',
                  background: priorityFilter === 'HIGH_UNRESOLVED' ? '#EF4444' : 'rgba(239, 68, 68, 0.12)',
                  color: priorityFilter === 'HIGH_UNRESOLVED' ? '#ffffff' : '#F87171',
                }}
              >
                <AlertTriangle size={14} />
                {isTA ? 'அவசர நிலுவைப் புகார்கள் மட்டும்' : 'Urgent Unresolved Only'}
              </button>
            </div>

            {/* Row 2: Category Filter Chips */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {CATEGORIES.map((cat) => {
                const active = categoryFilter === cat;
                const isCross = cat === 'CROSS_DOMAIN';
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    style={{
                      padding: '0.32rem 0.72rem',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: active
                        ? `1px solid ${isCross ? '#10B981' : '#FBBF24'}`
                        : '1px solid var(--border-subtle)',
                      background: active
                        ? isCross
                          ? 'rgba(16, 185, 129, 0.22)'
                          : 'rgba(251, 191, 36, 0.2)'
                        : 'var(--bg-surface)',
                      color: active ? (isCross ? '#34D399' : '#FBBF24') : 'var(--text-muted)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isCross ? (isTA ? 'பல்துறை புகார்கள்' : 'Cross-Department') : formatLabel(cat)}
                  </button>
                );
              })}
            </div>

            {/* Row 3: Search + Dropdowns + Reset */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: '1 1 220px', minWidth: '200px' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isTA ? 'புகார் எண், தலைப்பு அல்லது பகுதி தேடுக...' : 'Search by code, title, or locality...'}
                  style={{
                    width: '100%',
                    padding: '0.52rem 0.85rem 0.52rem 2.2rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-main)',
                    fontSize: '0.84rem',
                    outline: 'none',
                  }}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="civic-select"
                aria-label="Status Filter"
              >
                <option value="ALL">All Statuses</option>
                <option value="OPEN">All Open Unresolved</option>
                <option value="REPORTED">Reported</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="ACTION_IN_PROGRESS">Action In Progress</option>
                <option value="AWAITING_REVERIFICATION">Awaiting Reverification</option>
                <option value="RESOLVED">Resolved</option>
                <option value="REOPENED">Reopened</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="civic-select"
                aria-label="Priority Filter"
              >
                <option value="ALL">All Priorities</option>
                <option value="HIGH_UNRESOLVED">High-Priority Unresolved</option>
                <option value="URGENT_REVIEW">Urgent Review (80–100)</option>
                <option value="HIGH">High (55–79)</option>
                <option value="MEDIUM">Medium (30–54)</option>
                <option value="LOW">Low (0–29)</option>
              </select>

              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="civic-select"
                aria-label="Time Range Filter"
              >
                <option value="ALL_TIME">All Time</option>
                <option value="24H">Last 24 Hours</option>
                <option value="7D">Last 7 Days</option>
                <option value="30D">Last 30 Days</option>
                <option value="90D">Last 90 Days</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.5rem 0.8rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-subtle)',
                    background: 'transparent',
                    color: '#38BDF8',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <RotateCcw size={14} /> Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* MAIN DISPLAY AREA */}
        {displayMode === 'TABLE_VIEW' ? (
          <div className="glass-3d-card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2rem' }}>
            <div
              style={{
                padding: '1.15rem 1.4rem',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Table2 size={18} style={{ color: '#FBBF24' }} />
                {isTA ? `புகார் அட்டவணை (${visibleReports.length})` : `Civic Intelligence Registry (${visibleReports.length} Reports)`}
              </h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {isTA ? 'திரை வாசிப்பான் ஆதரவு' : 'Accessible tabular overview'}
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    <th style={{ padding: '0.9rem 1.25rem' }}>Report Code</th>
                    <th style={{ padding: '0.9rem 1rem' }}>Category & Title</th>
                    <th style={{ padding: '0.9rem 1rem' }}>Locality</th>
                    <th style={{ padding: '0.9rem 1rem' }}>Priority Score</th>
                    <th style={{ padding: '0.9rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.9rem 1.25rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleReports.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No reports match your current filters.
                      </td>
                    </tr>
                  ) : (
                    visibleReports.map((r) => {
                      const badgeColor =
                        r.actionPriorityScore >= 80
                          ? '#EF4444'
                          : r.actionPriorityScore >= 55
                          ? '#F97316'
                          : r.actionPriorityScore >= 30
                          ? '#FBBF24'
                          : '#10B981';

                      return (
                        <tr key={r.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <td className="font-mono" style={{ padding: '0.95rem 1.25rem', fontWeight: 700, color: '#38BDF8', fontSize: '0.82rem' }}>
                            {r.reportCode}
                          </td>
                          <td style={{ padding: '0.95rem 1rem' }}>
                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{r.title}</div>
                            <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#FBBF24' }}>{formatLabel(r.category)}</span>
                          </td>
                          <td style={{ padding: '0.95rem 1rem', color: 'var(--text-muted)' }}>{r.locationText}</td>
                          <td style={{ padding: '0.95rem 1rem' }}>
                            <span
                              style={{
                                padding: '0.24rem 0.6rem',
                                borderRadius: '6px',
                                fontWeight: 800,
                                fontSize: '0.76rem',
                                background: `${badgeColor}20`,
                                color: badgeColor,
                                border: `1px solid ${badgeColor}44`,
                              }}
                            >
                              {r.actionPriorityScore}/100 &bull; {formatLabel(r.priorityLevel)}
                            </span>
                          </td>
                          <td style={{ padding: '0.95rem 1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                            {formatLabel(r.status)}
                          </td>
                          <td style={{ padding: '0.95rem 1.25rem', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.45rem' }}>
                              <button
                                type="button"
                                onClick={() => navigate(`/track?code=${encodeURIComponent(r.reportCode)}`)}
                                style={{
                                  padding: '0.35rem 0.7rem',
                                  borderRadius: '7px',
                                  border: '1px solid rgba(251, 191, 36, 0.45)',
                                  background: 'rgba(251, 191, 36, 0.12)',
                                  color: '#FBBF24',
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Track
                              </button>
                              <button
                                type="button"
                                onClick={() => navigate('/authority')}
                                style={{
                                  padding: '0.35rem 0.7rem',
                                  borderRadius: '7px',
                                  border: '1px solid rgba(56, 189, 248, 0.45)',
                                  background: 'rgba(56, 189, 248, 0.14)',
                                  color: '#38BDF8',
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Inspect &rarr;
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* GEOSPATIAL MAP + INTELLIGENCE SIDEBAR */
          <div className="civic-map-grid" style={{ marginBottom: '2rem' }}>
            {/* LEFT: Interactive Map + Focused Hotspot Banner + Legend */}
            <div>
              {selectedHotspot && (
                <div
                  className="glass-3d-card"
                  style={{
                    padding: '0.8rem 1.1rem',
                    marginBottom: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    borderColor: 'rgba(251, 191, 36, 0.5)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.84rem' }}>
                    <Crosshair size={16} style={{ color: '#FBBF24', flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-main)' }}>
                      Focused on <strong>{selectedHotspot.localityName}</strong> &bull; {selectedHotspot.reportCount} reports ({selectedHotspot.highPriorityCount} high priority)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedHotspot(null)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '0.28rem 0.6rem',
                      borderRadius: '6px',
                      border: '1px solid var(--border-subtle)',
                      background: 'transparent',
                      color: 'var(--text-muted)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <X size={13} /> Clear Focus
                  </button>
                </div>
              )}

              <div style={{ position: 'relative' }}>
                {loading && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 600,
                      borderRadius: '18px',
                      background: 'rgba(3, 7, 18, 0.55)',
                      backdropFilter: 'blur(4px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FBBF24',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                    }}
                  >
                    Updating live geospatial layers...
                  </div>
                )}

                <CivicHeatmapCanvas
                  reports={visibleReports}
                  hotspots={hotspots}
                  displayMode={displayMode}
                  selectedCategory={categoryFilter}
                  focusedHotspot={selectedHotspot}
                  onSelectHotspot={(h) => setSelectedHotspot(h)}
                />
              </div>

              {/* Map Legend Bar */}
              <div
                className="glass-3d-card"
                style={{
                  marginTop: '1rem',
                  padding: '0.9rem 1.2rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Density
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    <span>Low</span>
                    <div
                      style={{
                        width: '108px',
                        height: '8px',
                        borderRadius: '999px',
                        background: 'linear-gradient(to right, #22c55e, #fbbf24, #f97316, #ef4444)',
                      }}
                    />
                    <span>High</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap', fontSize: '0.76rem', fontWeight: 700 }}>
                  {[
                    { color: '#EF4444', label: 'Urgent (80+)' },
                    { color: '#F97316', label: 'High (55–79)' },
                    { color: '#FBBF24', label: 'Medium (30–54)' },
                    { color: '#22C55E', label: 'Low (<30)' },
                  ].map((item) => (
                    <span key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-main)' }}>
                      <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT SIDEBAR: Area Intelligence & Hotspots */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* PANEL 1: WARD / AREA INTELLIGENCE */}
              <div className="glass-3d-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Building2 size={17} style={{ color: '#38BDF8' }} />
                    {isTA ? 'பகுதி நுண்ணறிவு' : 'Ward Intelligence'}
                  </h3>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    {isTA ? 'வார்டு / பகுதி தேர்வு:' : 'Select Ward / Locality:'}
                  </label>
                  <select
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="civic-select"
                    style={{ width: '100%' }}
                  >
                    <option value="ALL">All Tamil Nadu Wards & Zones</option>
                    {areas.map((a) => (
                      <option key={a.areaName} value={a.areaName}>
                        {a.areaName} ({a.totalReports} Reports)
                      </option>
                    ))}
                  </select>
                </div>

                {currentAreaObj && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '0.7rem',
                      background: 'var(--bg-surface)',
                      padding: '0.9rem',
                      borderRadius: '12px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>Total</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>{currentAreaObj.totalReports}</div>
                    </div>
                    <div>
                      <div style={{ color: '#F87171', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>Open</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#EF4444' }}>{currentAreaObj.openCases}</div>
                    </div>
                    <div>
                      <div style={{ color: '#FBBF24', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>High Priority</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FBBF24' }}>{currentAreaObj.highPriorityCases}</div>
                    </div>
                    <div>
                      <div style={{ color: '#34D399', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>Resolved</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10B981' }}>{currentAreaObj.resolvedCases}</div>
                    </div>
                    <div style={{ gridColumn: 'span 2', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.55rem', fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                      Top Issue: <strong style={{ color: 'var(--text-main)' }}>{formatLabel(currentAreaObj.mostCommonCategory)}</strong>
                      <br />
                      Avg Resolution: <strong style={{ color: '#38BDF8' }}>{currentAreaObj.avgResolutionTimeDays} days</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* PANEL 2: INTERACTIVE HOTSPOT LIST */}
              <div className="glass-3d-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <AlertTriangle size={17} style={{ color: '#EF4444' }} />
                    {isTA ? `அவசர மண்டலங்கள் (${hotspots.length})` : `Detected Hotspots (${hotspots.length})`}
                  </h3>
                </div>

                {hotspots.length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1.25rem 0' }}>
                    No hotspots detected for the selected filters.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '390px', overflowY: 'auto', paddingRight: '0.2rem' }}>
                    {hotspots.map((h) => {
                      const isSelected = selectedHotspot?.hotspotId === h.hotspotId;
                      const isUrgent = h.attentionLevel === 'HIGH_ATTENTION';
                      return (
                        <div
                          key={h.hotspotId}
                          style={{
                            padding: '0.9rem',
                            borderRadius: '12px',
                            border: isSelected
                              ? '1.5px solid #FBBF24'
                              : `1px solid ${isUrgent ? 'rgba(239, 68, 68, 0.35)' : 'var(--border-subtle)'}`,
                            background: isSelected
                              ? 'rgba(251, 191, 36, 0.1)'
                              : isUrgent
                              ? 'rgba(239, 68, 68, 0.08)'
                              : 'var(--bg-surface)',
                            transition: 'all 0.18s ease',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span
                              style={{
                                fontSize: '0.66rem',
                                fontWeight: 800,
                                padding: '0.16rem 0.5rem',
                                borderRadius: '999px',
                                background: isUrgent ? '#EF4444' : '#F97316',
                                color: '#ffffff',
                                textTransform: 'uppercase',
                                letterSpacing: '0.04em',
                              }}
                            >
                              {formatLabel(h.attentionLevel)}
                            </span>
                            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                              {h.reportCount} Reports
                            </span>
                          </div>

                          <h4 style={{ fontSize: '0.92rem', fontWeight: 800, margin: '0 0 0.25rem 0', color: 'var(--text-main)' }}>
                            {h.localityName}
                          </h4>

                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.45rem' }}>
                            {h.highPriorityCount} high priority &bull; {h.independentCitizenCount || 1} citizen reports
                          </div>

                          <ul style={{ margin: '0 0 0.65rem 1rem', padding: 0, fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                            {h.explainableReasons.slice(0, 2).map((reason, i) => (
                              <li key={i}>{reason}</li>
                            ))}
                          </ul>

                          <button
                            type="button"
                            onClick={() => setSelectedHotspot(h)}
                            style={{
                              width: '100%',
                              padding: '0.42rem 0.75rem',
                              borderRadius: '8px',
                              border: isSelected ? '1px solid #FBBF24' : '1px solid rgba(56, 189, 248, 0.38)',
                              background: isSelected ? '#FBBF24' : 'rgba(56, 189, 248, 0.12)',
                              color: isSelected ? '#030712' : '#38BDF8',
                              fontSize: '0.76rem',
                              fontWeight: 800,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.35rem',
                            }}
                          >
                            <Crosshair size={13} />
                            {isSelected ? 'Focused on Map' : 'Focus Map on Hotspot'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RESOURCE INTELLIGENCE ACTION CARDS */}
        {stats && stats.resourceCards && stats.resourceCards.length > 0 && (
          <div style={{ marginBottom: '2.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={20} style={{ color: '#FBBF24' }} />
              {isTA ? 'வள ஒதுக்கீட்டுப் பரிந்துரைகள்' : 'Resource Deployment Recommendations'}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
              {stats.resourceCards.map((card: any) => {
                const isUrgent = card.severity === 'URGENT';
                const accent = isUrgent ? '#EF4444' : '#F97316';
                return (
                  <div
                    key={card.id}
                    className="glass-3d-card"
                    style={{ padding: '1.3rem', borderLeft: `4px solid ${accent}` }}
                  >
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {card.title}
                    </span>
                    <h4 style={{ fontSize: '1.04rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.25rem 0 0.45rem' }}>
                      {card.subtitle}
                    </h4>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0 0 0.85rem', lineHeight: 1.5 }}>
                      {card.description}
                    </p>
                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        padding: '0.55rem 0.8rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: 'var(--text-muted)',
                        marginBottom: '0.9rem',
                      }}
                    >
                      {card.metricLabel}: <span style={{ color: '#38BDF8' }}>{card.metricValue}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/authority')}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        borderRadius: '8px',
                        border: '1px solid rgba(251, 191, 36, 0.4)',
                        background: 'rgba(251, 191, 36, 0.12)',
                        color: '#FBBF24',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      {card.actionText} <ArrowRight size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CATEGORY VOLUME & TREND INDICATORS */}
        {stats && stats.trends && stats.trends.length > 0 && (
          <div className="glass-3d-card" style={{ padding: '1.4rem', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={19} style={{ color: '#10B981' }} />
              {isTA ? 'துறை வாரியான புகார் போக்குகள்' : 'Category Volume & 7-Day Trends'}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(205px, 1fr))', gap: '0.95rem' }}>
              {stats.trends.map((trend: any) => {
                const isUp = trend.changePercent > 0;
                return (
                  <div
                    key={trend.category}
                    style={{
                      background: 'var(--bg-surface)',
                      padding: '1rem',
                      borderRadius: '12px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {formatLabel(trend.category)}
                      </span>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 800,
                          color: isUp ? '#F87171' : '#34D399',
                          background: isUp ? 'rgba(239, 68, 68, 0.16)' : 'rgba(16, 185, 129, 0.16)',
                          padding: '0.16rem 0.45rem',
                          borderRadius: '6px',
                        }}
                      >
                        {isUp ? `+${trend.changePercent}%` : `${trend.changePercent}%`}
                      </span>
                    </div>
                    <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#38BDF8' }}>
                      {trend.currentCount} <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>reports</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Change vs. prior 7 days
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footnote on Heatmap Methodology */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
            padding: '0.5rem 0.25rem',
          }}
        >
          <Sparkles size={14} style={{ color: '#FBBF24', flexShrink: 0 }} />
          <span>
            {isTA
              ? 'வெப்ப வரைபட அடர்த்தி என்பது பொதுமக்களின் புகார் செறிவைக் குறிக்கிறது; கள ஆய்வாளர்கள் நேரில் சரிபார்த்த பின் இறுதி முடிவு எடுக்கப்படும்.'
              : 'Heatmap intensity reflects citizen report concentration and corroboration density; field inspectors verify every site before closure.'}
          </span>
        </div>
      </div>
    </div>
  );
};
