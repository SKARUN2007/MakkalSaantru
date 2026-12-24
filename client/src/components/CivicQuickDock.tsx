import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  X,
  Camera,
  ShieldCheck,
  FileCheck2,
  PhoneCall,
  Copy,
  Check,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const CivicQuickDock: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';
  const [open, setOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [copied, setCopied] = useState<string | null>(null);

  const faqs = [
    {
      q: isTA ? 'மூன்று-ஆதார சரிபார்ப்பு எவ்வாறு செயல்படுகிறது?' : 'How does Three-Source Verification work?',
      a: isTA
        ? 'ஒப்பந்ததாரர் பதிவேற்றும் ஆதாரம், பொதுமக்கள் வழங்கும் களப் புகைப்படம் மற்றும் AI ஒப்பீடு ஆகிய மூன்றையும் அரசுப் பொறியாளர் ஆய்வு செய்து இறுதி முடிவெடுப்பார்.'
        : 'Contractors upload stage evidence, nearby citizens corroborate on-ground reality, AI flags visual/GPS anomalies, and a human inspector makes the final decision.',
    },
    {
      q: isTA ? 'இணையம் இல்லாமல் புகார் பதிவு செய்யலாமா?' : 'Can I submit evidence offline?',
      a: isTA
        ? 'ஆம். உங்கள் புகைப்படங்களும் GPS தகவலும் உங்கள் சாதனத்தில் பாதுகாப்பாகச் சேமிக்கப்பட்டு இணையம் கிடைத்தவுடன் தானாக ஒத்திசைக்கப்படும்.'
        : 'Yes! MakkalSaantru is offline-first. Your geotagged photos queue safely in IndexedDB and auto-sync once connectivity returns.',
    },
    {
      q: isTA ? 'SHA-256 சான்று எதற்காக?' : 'Why is every upload SHA-256 hashed?',
      a: isTA
        ? 'ஒவ்வொரு ஆதாரத்திற்கும் தனித்துவமான கிரிப்டோ கைரேகை உருவாக்கப்படுவதால் பதிவேற்றிய பின் யாராலும் அதை மாற்ற முடியாது.'
        : 'Server-side SHA-256 hashing creates a tamper-evident cryptographic fingerprint proving the photo was never altered after submission.',
    },
  ];

  const handleCopy = (num: string) => {
    navigator.clipboard?.writeText(num).catch(() => {});
    setCopied(num);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div style={{ position: 'fixed', bottom: '1.25rem', right: '1.25rem', zIndex: 1100 }}>
      {open && (
        <div
          className="animate-in"
          style={{
            width: '340px',
            maxWidth: 'calc(100vw - 2rem)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-strong)',
            borderRadius: '20px',
            boxShadow: 'var(--shadow-lg)',
            marginBottom: '0.75rem',
            overflow: 'hidden',
            color: 'var(--text-main)',
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #06162B 0%, #0A2240 100%)',
              color: '#ffffff',
              padding: '1rem 1.15rem',
              borderBottom: '2px solid #C8962E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <Sparkles size={17} color="#fbbf24" />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                  {isTA ? 'மக்கள் சான்று உதவியாளர்' : 'Civic Quick Guide'}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#cbd5e1' }}>
                  {isTA ? 'விரைவு செயல்கள் & உதவி' : 'Instant actions, FAQs & helplines'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Civic Quick Guide"
              style={{ color: '#e2e8f0', padding: '0.25rem' }}
            >
              <X size={18} />
            </button>
          </div>

          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {/* Quick Action Tiles */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
              <Link
                to="/citizen/report"
                onClick={() => setOpen(false)}
                style={{
                  padding: '0.65rem',
                  borderRadius: '12px',
                  background: 'var(--brand-primary-soft)',
                  border: '1px solid rgba(15, 118, 110, 0.22)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.3rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--brand-primary)',
                }}
              >
                <Camera size={16} />
                <span>{isTA ? 'புகாரளி' : 'Report Issue'}</span>
              </Link>
              <Link
                to="/transparency"
                onClick={() => setOpen(false)}
                style={{
                  padding: '0.65rem',
                  borderRadius: '12px',
                  background: 'var(--brand-accent-soft)',
                  border: '1px solid rgba(217, 119, 6, 0.25)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.3rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--brand-accent)',
                }}
              >
                <FileCheck2 size={16} />
                <span>{isTA ? 'SHA-256 சரிபார்' : 'Verify Hash'}</span>
              </Link>
            </div>

            {/* Interactive FAQs */}
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-subtle)', marginBottom: '0.45rem' }}>
                {isTA ? 'அடிக்கடி கேட்கப்படும் கேள்விகள்' : 'How It Works'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {faqs.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      background: 'var(--bg-card)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        textAlign: 'left',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: 'var(--text-main)',
                      }}
                    >
                      <span>{item.q}</span>
                      <ChevronRight
                        size={14}
                        style={{
                          flexShrink: 0,
                          transform: activeFaq === idx ? 'rotate(90deg)' : 'none',
                          transition: 'transform 0.15s ease',
                        }}
                      />
                    </button>
                    {activeFaq === idx && (
                      <div style={{ padding: '0 0.75rem 0.65rem', fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Helplines with one-click copy */}
            <div
              style={{
                padding: '0.65rem 0.8rem',
                borderRadius: '12px',
                background: 'var(--bg-card-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PhoneCall size={15} color="#0d9488" />
                <div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-subtle)' }}>
                    {isTA ? 'உதவி எண்' : 'CM Helpline'}
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.84rem', fontWeight: 800 }}>
                    1100
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('1100')}
                style={{
                  padding: '0.32rem 0.6rem',
                  borderRadius: '8px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                {copied === '1100' ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                <span>{copied === '1100' ? (isTA ? 'நகலெடுக்கப்பட்டது' : 'Copied') : (isTA ? 'நகலெடு' : 'Copy')}</span>
              </button>
            </div>

            <Link
              to="/citizen"
              onClick={() => setOpen(false)}
              className="btn-primary w-100"
              style={{ padding: '0.55rem 1rem', fontSize: '0.82rem' }}
            >
              <ShieldCheck size={15} />
              <span>{isTA ? 'பொதுப்பணிகளைப் பார்' : 'Explore Public Works'}</span>
            </Link>
          </div>
        </div>
      )}

      {/* Floating Toggle Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Civic Quick Guide"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.7rem 1.05rem',
          borderRadius: '9999px',
          background: 'linear-gradient(135deg, #06162B 0%, #0A2240 100%)',
          color: '#F5C761',
          fontWeight: 800,
          fontSize: '0.84rem',
          boxShadow: '0 10px 28px rgba(6, 22, 43, 0.45)',
          border: '1.5px solid #C8962E',
        }}
      >
        {open ? <X size={17} /> : <HelpCircle size={17} color="#5eead4" />}
        <span>{isTA ? 'உதவி' : 'Civic Guide'}</span>
      </button>
    </div>
  );
};
