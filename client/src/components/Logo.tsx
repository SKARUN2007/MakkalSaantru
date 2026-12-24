import React from 'react';

interface LogoProps {
  size?: number;
  showText?: boolean;
  layout?: 'horizontal' | 'vertical';
  className?: string;
  theme?: 'dark' | 'light' | 'auto';
  subtext?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 36,
  showText = true,
  layout = 'horizontal',
  className = '',
  theme = 'auto',
}) => {
  const titleColor =
    theme === 'dark' ? '#FFFFFF' : theme === 'light' ? '#0B1220' : 'var(--text-main)';

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        flexDirection: layout === 'vertical' ? 'column' : 'row',
        gap: '0.65rem',
      }}
    >
      {/* #5: 3D Gold Ribbon "MS" Crest */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          flexShrink: 0,
          filter: 'drop-shadow(0 4px 12px rgba(245, 158, 11, 0.25))',
        }}
      >
        <defs>
          <linearGradient id="msCrestBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#111C38" />
            <stop offset="1" stopColor="#030712" />
          </linearGradient>
          <linearGradient id="msCrestGold" x1="12" y1="14" x2="52" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEF08A" />
            <stop offset="0.5" stopColor="#F59E0B" />
            <stop offset="1" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="58" height="58" rx="16" fill="url(#msCrestBg)" stroke="url(#msCrestGold)" strokeWidth="2.4" />
        <path d="M13 46V19L26 32L39 19V46" stroke="#F8FAFC" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M51 23C50.5 19.5 47 18 43 19.2C39 20.4 38.5 24.8 42 27.3L47 30.8C50.8 33.4 50 39.8 44.8 42.2C40.5 44.2 35.8 42.5 34.5 39.5"
          stroke="url(#msCrestGold)"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <circle cx="26" cy="46" r="3.4" fill="#34D399" />
      </svg>

      {showText && (
        <span
          className="font-display"
          style={{
            fontWeight: 700,
            fontSize: Math.max(size * 0.5, 18),
            letterSpacing: '-0.03em',
            color: titleColor,
            lineHeight: 1,
          }}
        >
          Makkal<span style={{ color: '#FBBF24' }}>Saantru</span>
        </span>
      )}
    </div>
  );
};
