import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';

  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        background: 'var(--bg-subtle)',
        marginTop: '4rem',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem',
            paddingBottom: '1.75rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <Logo size={28} theme="auto" />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.86rem', fontWeight: 500, color: 'var(--text-muted)' }}>
            <Link to="/citizen">{isTA ? 'பொதுப்பணிகள்' : 'Public Works'}</Link>
            <Link to="/citizen/report">{isTA ? 'புகாரளி' : 'Report Issue'}</Link>
            <Link to="/transparency">{isTA ? 'லெட்ஜர்' : 'Open Ledger'}</Link>
            <Link to="/authority/civic-map">{isTA ? 'வரைபடம்' : 'Civic Map'}</Link>
            <Link to="/contractor">{isTA ? 'ஒப்பந்ததாரர்' : 'Contractor'}</Link>
            <Link to="/authority">{isTA ? 'ஆய்வாளர்' : 'Authority'}</Link>
          </div>
        </div>

        <div
          style={{
            paddingTop: '1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            fontSize: '0.78rem',
            color: 'var(--text-subtle)',
          }}
        >
          <span>© 2026 MakkalSaantru</span>
          <span>
            {isTA
              ? 'பொதுமக்கள் • AI உதவி • மனித சரிபார்ப்பு'
              : 'Citizen-Powered • AI-Assisted • Human-Verified'}
          </span>
        </div>
      </div>
    </footer>
  );
};
