import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Search,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Logo } from './Logo';

interface NavbarProps {
  userRole?: string | null;
  onLogout?: () => void;
  onOpenSearch?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ userRole, onLogout, onOpenSearch }) => {
  const location = useLocation();
  const { language, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isTA = language === 'TA';

  const navItems = [
    { to: '/', label: isTA ? 'முகப்பு' : 'Overview', match: (p: string) => p === '/' },
    { to: '/citizen', label: isTA ? 'பொதுப்பணிகள்' : 'Public Works', match: (p: string) => p === '/citizen' || p.startsWith('/citizen/projects') },
    { to: '/track', label: isTA ? 'கண்காணி' : 'Track', match: (p: string) => p === '/track' },
    { to: '/transparency', label: isTA ? 'லெட்ஜர்' : 'Open Ledger', match: (p: string) => p === '/transparency' },
    { to: '/authority/civic-map', label: isTA ? 'வரைபடம்' : 'Civic Map', match: (p: string) => p === '/authority/civic-map' },
  ];

  if (userRole === 'CONTRACTOR') {
    navItems.push({ to: '/contractor', label: isTA ? 'ஒப்பந்ததாரர்' : 'Contractor', match: (p: string) => p.startsWith('/contractor') });
  }
  if (userRole === 'INSPECTOR' || userRole === 'ADMIN') {
    navItems.push({ to: '/authority', label: isTA ? 'ஆய்வாளர்' : 'Authority', match: (p: string) => p === '/authority' });
  }
  if (userRole === 'ADMIN') {
    navItems.push({ to: '/admin', label: isTA ? 'நிர்வாகம்' : 'Admin', match: (p: string) => p.startsWith('/admin') });
  }

  return (
    <header className="dpi-header">
      <div className="dpi-hairline" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px', gap: '1rem' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <Logo size={32} theme="auto" />
          </Link>

          <nav className="desktop-only" style={{ alignItems: 'center', gap: '0.2rem' }}>
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`dpi-nav-link ${item.match(location.pathname) ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Search portal"
                title="Search (⌘K)"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.4rem 0.65rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-card-secondary)',
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                  fontWeight: 500,
                }}
              >
                <Search size={14} />
                <kbd className="desktop-only font-mono" style={{ fontSize: '0.68rem', opacity: 0.8 }}>⌘K</kbd>
              </button>
            )}

            <button
              type="button"
              onClick={toggleLanguage}
              style={{
                padding: '0.4rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-card)',
                color: 'var(--text-main)',
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
            >
              {isTA ? 'EN' : 'தமிழ்'}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-card)',
                color: 'var(--text-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {userRole ? (
              <div className="desktop-only" style={{ alignItems: 'center', gap: '0.45rem' }}>
                <span className="badge badge-consistent">{userRole}</span>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Sign out"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="btn-primary desktop-only"
                style={{ padding: '0.46rem 0.95rem', fontSize: '0.84rem' }}
              >
                {isTA ? 'உள்நுழைவு' : 'Sign In'}
              </Link>
            )}

            <button
              type="button"
              className="mobile-only"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-main)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            background: 'var(--bg-elevated)',
            padding: '0.85rem 1.25rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.35rem',
          }}
        >
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={`dpi-nav-link ${item.match(location.pathname) ? 'active' : ''}`}
              style={{ padding: '0.65rem 0.75rem' }}
            >
              {item.label}
            </Link>
          ))}
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem' }}>
            <Link to="/citizen/report" onClick={() => setMobileMenuOpen(false)} className="btn-outline" style={{ flex: 1 }}>
              {isTA ? 'புகார்' : 'Report Issue'}
            </Link>
            {userRole ? (
              <button type="button" onClick={() => { setMobileMenuOpen(false); onLogout?.(); }} className="btn-primary" style={{ flex: 1 }}>
                {isTA ? 'வெளியேறு' : 'Sign Out'}
              </button>
            ) : (
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn-primary" style={{ flex: 1 }}>
                {isTA ? 'உள்நுழைவு' : 'Sign In'}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
