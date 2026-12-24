import React, { useMemo, useState } from 'react';
import { Trophy, Clock, ShieldCheck, CheckCircle2, ArrowUpDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface DistrictRow {
  district: string;
  tamilName: string;
  worksCount: number;
  completionRate: number;
  avgResolutionDays: number;
  trustScore: number;
  budgetLakhs: number;
}

const BASELINE_DISTRICTS: DistrictRow[] = [
  { district: 'Coimbatore', tamilName: 'கோயம்புத்தூர்', worksCount: 18, completionRate: 84, avgResolutionDays: 3.1, trustScore: 95, budgetLakhs: 142 },
  { district: 'Chennai', tamilName: 'சென்னை', worksCount: 29, completionRate: 79, avgResolutionDays: 3.6, trustScore: 93, budgetLakhs: 285 },
  { district: 'Tiruchirappalli', tamilName: 'திருச்சிராப்பள்ளி', worksCount: 16, completionRate: 81, avgResolutionDays: 3.4, trustScore: 92, budgetLakhs: 118 },
  { district: 'Madurai', tamilName: 'மதுரை', worksCount: 15, completionRate: 76, avgResolutionDays: 4.1, trustScore: 89, budgetLakhs: 108 },
  { district: 'Thanjavur', tamilName: 'தஞ்சாவூர்', worksCount: 12, completionRate: 78, avgResolutionDays: 3.9, trustScore: 90, budgetLakhs: 94 },
  { district: 'Thiruvallur', tamilName: 'திருவள்ளூர்', worksCount: 14, completionRate: 72, avgResolutionDays: 4.4, trustScore: 87, budgetLakhs: 112 },
];

type SortMetric = 'trustScore' | 'completionRate' | 'avgResolutionDays';

export const DistrictLeaderboard: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';
  const [sortBy, setSortBy] = useState<SortMetric>('trustScore');

  const sorted = useMemo(() => {
    return [...BASELINE_DISTRICTS].sort((a, b) => {
      if (sortBy === 'avgResolutionDays') return a.avgResolutionDays - b.avgResolutionDays;
      return b[sortBy] - a[sortBy];
    });
  }, [sortBy]);

  return (
    <div className="glass-3d-card" style={{ padding: '1.5rem', marginTop: '2rem' }}>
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
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.74rem',
              fontWeight: 800,
              color: '#FBBF24',
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              marginBottom: '0.3rem',
            }}
          >
            <Trophy size={14} />
            {isTA ? 'மாவட்ட வெளிப்படைத்தன்மை தரவரிசை' : 'Tamil Nadu District Transparency Leaderboard'}
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
            {isTA ? 'மாவட்ட வாரியான பொதுப்பணி செயல்திறன்' : 'District Performance & Citizen Trust Index'}
          </h3>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {(
            [
              { id: 'trustScore', label: isTA ? 'நம்பிக்கை மதிப்பெண்' : 'Trust Score', icon: ShieldCheck },
              { id: 'completionRate', label: isTA ? 'நிறைவு விகிதம்' : 'Completion %', icon: CheckCircle2 },
              { id: 'avgResolutionDays', label: isTA ? 'விரைவு தீர்வு' : 'Fastest Resolution', icon: Clock },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = sortBy === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSortBy(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.42rem 0.78rem',
                  borderRadius: '9px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: active ? '1.5px solid #FBBF24' : '1px solid var(--border-subtle)',
                  background: active ? 'rgba(251, 191, 36, 0.16)' : 'var(--bg-surface)',
                  color: active ? '#FBBF24' : 'var(--text-muted)',
                }}
              >
                <Icon size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
          <thead>
            <tr
              style={{
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--text-muted)',
                fontSize: '0.74rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              <th style={{ padding: '0.75rem 0.85rem' }}>Rank</th>
              <th style={{ padding: '0.75rem 0.85rem' }}>{isTA ? 'மாவட்டம்' : 'District'}</th>
              <th style={{ padding: '0.75rem 0.85rem' }}>{isTA ? 'நிறைவு விகிதம்' : 'Completion Rate'}</th>
              <th style={{ padding: '0.75rem 0.85rem' }}>{isTA ? 'சராசரி தீர்வு' : 'Avg Resolution'}</th>
              <th style={{ padding: '0.75rem 0.85rem', textAlign: 'right' }}>{isTA ? 'நம்பிக்கை மதிப்பெண்' : 'Citizen Trust'}</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, idx) => {
              const rankColor = idx === 0 ? '#FBBF24' : idx === 1 ? '#CBD5E1' : idx === 2 ? '#F97316' : 'var(--text-muted)';
              return (
                <tr key={row.district} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.85rem', fontWeight: 900, color: rankColor, fontSize: '0.92rem' }}>
                    #{idx + 1}
                  </td>
                  <td style={{ padding: '0.85rem' }}>
                    <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>
                      {isTA ? row.tamilName : row.district}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                      {row.worksCount} works &bull; ₹{(row.budgetLakhs / 100).toFixed(2)} Cr tracked
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem', minWidth: '170px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div
                        style={{
                          flex: 1,
                          height: '8px',
                          borderRadius: '999px',
                          background: 'var(--bg-surface)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          className="progress-bar-animated"
                          style={{
                            width: `${row.completionRate}%`,
                            height: '100%',
                            borderRadius: '999px',
                            background: 'linear-gradient(90deg, #38BDF8, #10B981)',
                          }}
                        />
                      </div>
                      <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.8rem', minWidth: '36px' }}>
                        {row.completionRate}%
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem', fontWeight: 700, color: '#38BDF8' }}>
                    {row.avgResolutionDays} {isTA ? 'நாட்கள்' : 'days'}
                  </td>
                  <td style={{ padding: '0.85rem', textAlign: 'right' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        padding: '0.26rem 0.65rem',
                        borderRadius: '999px',
                        fontWeight: 800,
                        fontSize: '0.78rem',
                        background: 'rgba(16, 185, 129, 0.16)',
                        color: '#34D399',
                        border: '1px solid rgba(52, 211, 153, 0.35)',
                      }}
                    >
                      <ArrowUpDown size={11} style={{ opacity: 0.6 }} />
                      {row.trustScore}/100
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
