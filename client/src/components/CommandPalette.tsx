import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  ShieldCheck,
  Camera,
  MapPin,
  FileCheck2,
  QrCode,
  HardHat,
  Compass,
  Sun,
  Moon,
  Globe,
  Eye,
  Building2,
  UserCheck,
} from 'lucide-react';
import { Project, User } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (user: User, token: string) => void;
}

interface CommandItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const navigate = useNavigate();
  const { language, toggleLanguage } = useLanguage();
  const { theme, toggleTheme, simpleMode, toggleSimpleMode } = useTheme();
  const { showToast } = useToast();
  const isTA = language === 'TA';

  const quickDemoLogin = async (email: string, password: string, dest: string, label: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      onLoginSuccess?.(data.user, data.token);
      showToast(`Switched to ${label} workspace`, 'success');
      navigate(dest);
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Quick switch failed', 'error');
    }
  };

  const [query, setQuery] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setSelectedIndex(0);
    setTimeout(() => inputRef.current?.focus(), 40);

    let cancelled = false;
    fetch('/api/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.projects) {
          setProjects(data.projects);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const go = (path: string) => () => {
      navigate(path);
      onClose();
    };

    const quickActions: CommandItem[] = [
      {
        id: 'act-report',
        group: isTA ? 'விரைவு செயல்கள்' : 'Quick Actions',
        title: isTA ? 'புதிய களப் புகார் பதிவு செய்' : 'Report a Civic Issue',
        subtitle: isTA ? 'புகைப்படம் + GPS + AI வகைப்பாடு' : 'Geotagged photo, AI classification & PDF proof',
        icon: <Camera size={16} color="#0d9488" />,
        action: go('/citizen/report'),
      },
      {
        id: 'act-verify',
        group: isTA ? 'விரைவு செயல்கள்' : 'Quick Actions',
        title: isTA ? 'பொதுப்பணிகளைச் சரிபார்' : 'Browse & Verify Public Works',
        subtitle: isTA ? 'அருகிலுள்ள திட்டங்களைக் காண்க' : 'Inspect active works & submit ground proof',
        icon: <ShieldCheck size={16} color="#0d9488" />,
        action: go('/citizen'),
      },
      {
        id: 'act-track',
        group: isTA ? 'விரைவு செயல்கள்' : 'Quick Actions',
        title: isTA ? 'திட்டம் அல்லது புகார் கண்காணி' : 'Track Case or Public Work',
        subtitle: isTA ? 'குறியீடு மூலம் நேரடி நிலை' : 'Live timeline lookup by tracking or site code',
        icon: <Search size={16} color="#0F3D8A" />,
        action: go('/track'),
      },
      {
        id: 'act-ledger',
        group: isTA ? 'விரைவு செயல்கள்' : 'Quick Actions',
        title: isTA ? 'வெளிப்படை லெட்ஜர் & ஆவண சரிபார்ப்பு' : 'Open Transparency Ledger',
        subtitle: isTA ? 'நிதிப் பகுப்பாய்வு & ஆவண உறுதிப்படுத்தல்' : 'Public budget overview & document authenticity check',
        icon: <FileCheck2 size={16} color="#d97706" />,
        action: go('/transparency'),
      },
      {
        id: 'act-map',
        group: isTA ? 'விரைவு செயல்கள்' : 'Quick Actions',
        title: isTA ? 'புவிசார் வெப்ப வரைபடம்' : 'Open Civic Intelligence Map',
        subtitle: isTA ? '250மீ பகுதி பகுப்பாய்வு' : 'Interactive 250m hotspot & risk heatmap',
        icon: <MapPin size={16} color="#2563eb" />,
        action: go('/authority/civic-map'),
      },
      {
        id: 'act-qr',
        group: isTA ? 'விரைவு செயல்கள்' : 'Quick Actions',
        title: isTA ? 'QR குறியீடு மூலம் திட்டம் தேடு' : 'Resolve Project QR / Verification Code',
        subtitle: isTA ? 'தளப் பலகை குறியீடு' : 'Look up a public work using its site code',
        icon: <QrCode size={16} color="#7c3aed" />,
        action: go('/citizen/qr-resolve'),
      },
    ];

    const workspaces: CommandItem[] = [
      {
        id: 'role-citizen',
        group: isTA ? 'விரைவு டெமோ உள்நுழைவு' : '1-Click Role Switch',
        title: isTA ? 'பொதுமக்கள் கணக்கிற்கு மாறு' : 'Switch to Citizen Demo',
        subtitle: 'citizen@makkalsaantru.gov.in → /citizen',
        icon: <ShieldCheck size={16} color="#0B7A4B" />,
        action: () => quickDemoLogin('citizen@makkalsaantru.gov.in', 'citizen123', '/citizen', 'Citizen'),
      },
      {
        id: 'role-contractor',
        group: isTA ? 'விரைவு டெமோ உள்நுழைவு' : '1-Click Role Switch',
        title: isTA ? 'ஒப்பந்ததாரர் கணக்கிற்கு மாறு' : 'Switch to Contractor Demo',
        subtitle: 'contractor@makkalsaantru.gov.in → /contractor',
        icon: <HardHat size={16} color="#D97706" />,
        action: () => quickDemoLogin('contractor@makkalsaantru.gov.in', 'contractor123', '/contractor', 'Contractor'),
      },
      {
        id: 'role-inspector',
        group: isTA ? 'விரைவு டெமோ உள்நுழைவு' : '1-Click Role Switch',
        title: isTA ? 'கள ஆய்வாளர் கணக்கிற்கு மாறு' : 'Switch to Inspector Demo',
        subtitle: 'inspector@makkalsaantru.gov.in → /authority',
        icon: <Compass size={16} color="#0F3D8A" />,
        action: () => quickDemoLogin('inspector@makkalsaantru.gov.in', 'inspector123', '/authority', 'Inspector'),
      },
      {
        id: 'role-admin',
        group: isTA ? 'விரைவு டெமோ உள்நுழைவு' : '1-Click Role Switch',
        title: isTA ? 'நிர்வாகி கணக்கிற்கு மாறு' : 'Switch to Admin Demo',
        subtitle: 'admin@makkalsaantru.gov.in → /admin',
        icon: <UserCheck size={16} color="#7C3AED" />,
        action: () => quickDemoLogin('admin@makkalsaantru.gov.in', 'admin123', '/admin', 'Admin'),
      },
    ];

    const preferences: CommandItem[] = [
      {
        id: 'pref-theme',
        group: isTA ? 'அமைப்புகள்' : 'Preferences',
        title: theme === 'dark' ? (isTA ? 'வெளிச்ச முறைக்கு மாறு' : 'Switch to Light Mode') : (isTA ? 'இருண்ட முறைக்கு மாறு' : 'Switch to Dark Mode'),
        icon: theme === 'dark' ? <Sun size={16} color="#f59e0b" /> : <Moon size={16} color="#38bdf8" />,
        action: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: 'pref-lang',
        group: isTA ? 'அமைப்புகள்' : 'Preferences',
        title: isTA ? 'Switch Language to English' : 'மொழியைத் தமிழாக மாற்று (Tamil)',
        icon: <Globe size={16} color="#14b8a6" />,
        action: () => {
          toggleLanguage();
          onClose();
        },
      },
      {
        id: 'pref-contrast',
        group: isTA ? 'அமைப்புகள்' : 'Preferences',
        title: simpleMode
          ? isTA ? 'உயர் மாறுபாடு முறையை அணை' : 'Disable High-Contrast Mode'
          : isTA ? 'உயர் மாறுபாடு முறையை இயக்கு' : 'Enable High-Contrast Senior Mode',
        icon: <Eye size={16} color="#f59e0b" />,
        action: () => {
          toggleSimpleMode();
          onClose();
        },
      },
    ];

    const projectItems: CommandItem[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      group: isTA ? 'பொதுப்பணித் திட்டங்கள்' : 'Live Public Works',
      title: p.title,
      subtitle: `${p.location} • ${p.category} • ${p.reportedProgress}%`,
      icon: <Building2 size={16} color="#0f766e" />,
      action: go(`/citizen/projects/${p.id}`),
    }));

    const all = [...quickActions, ...projectItems, ...workspaces, ...preferences];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 12);

    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q)
    );
  }, [projects, query, isTA, theme, simpleMode, navigate, onClose, toggleTheme, toggleLanguage, toggleSimpleMode]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        items[selectedIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, items, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: 'rgba(6, 10, 20, 0.68)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '10vh 1rem 1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '620px',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-strong)',
          borderRadius: '20px',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          color: 'var(--text-main)',
        }}
      >
        {/* Search Input Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '1rem 1.2rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <Search size={19} style={{ color: 'var(--brand-primary)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isTA
                ? 'திட்டங்கள், புகாரளிப்பு, வரைபடம் அல்லது அமைப்புகளைத் தேடு...'
                : 'Search projects, actions, workspaces, or preferences...'
            }
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              color: 'var(--text-main)',
              fontSize: '0.98rem',
              fontWeight: 500,
              outline: 'none',
              boxShadow: 'none',
            }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            style={{
              color: 'var(--text-subtle)',
              padding: '0.25rem',
              borderRadius: '6px',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Results List */}
        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '0.6rem' }}>
          {items.length === 0 ? (
            <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {isTA ? 'பொருந்தும் முடிவுகள் எதுவும் இல்லை.' : 'No matching projects or commands found.'}
            </div>
          ) : (
            items.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.action}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.85rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: '12px',
                    background: active ? 'var(--brand-primary-soft)' : 'transparent',
                    color: 'var(--text-main)',
                    textAlign: 'left',
                    transition: 'background 0.12s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <div
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '10px',
                        background: 'var(--bg-card-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {item.icon}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        color: 'var(--text-subtle)',
                        background: 'var(--bg-card-secondary)',
                        padding: '0.16rem 0.45rem',
                        borderRadius: '6px',
                      }}
                    >
                      {item.group}
                    </span>
                    {active && <ArrowRight size={14} style={{ color: 'var(--brand-primary)' }} />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.65rem 1.1rem',
            borderTop: '1px solid var(--border-subtle)',
            background: 'var(--bg-card-secondary)',
            fontSize: '0.74rem',
            color: 'var(--text-subtle)',
          }}
        >
          <span>↑↓ {isTA ? 'நகர்த்த' : 'Navigate'} • ↵ {isTA ? 'திறக்க' : 'Select'}</span>
          <span>ESC {isTA ? 'மூட' : 'Close'}</span>
        </div>
      </div>
    </div>
  );
};
