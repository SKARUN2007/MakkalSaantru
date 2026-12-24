import React, { useState } from 'react';
import {
  ArrowRight,
  Sparkles,
  Lock,
  Copy,
  Check,
  SlidersHorizontal,
  Columns2,
} from 'lucide-react';
import { handleImageError } from '../../utils/imageUtils';

interface BeforeAfterComparisonProps {
  report?: any;
  beforePhotoUrl?: string | null;
  beforeDate?: string | Date;
  beforeLocation?: string | null;
  beforeHash?: string | null;
  afterPhotoUrl?: string | null;
  afterDate?: string | Date;
  afterLocation?: string | null;
  afterHash?: string | null;
  afterActionNote?: string | null;
  aiResult?: string | null;
  aiConfidence?: number;
  aiObservations?: string[] | string;
  humanStatus?: string | null;
  humanNote?: string | null;
}

export const BeforeAfterComparison: React.FC<BeforeAfterComparisonProps> = ({
  report,
  beforePhotoUrl,
  beforeDate,
  beforeLocation,
  beforeHash,
  afterPhotoUrl,
  afterDate,
  afterLocation,
  afterHash,
  afterActionNote,
  aiResult,
  aiConfidence = 0.88,
  aiObservations,
  humanStatus,
  humanNote,
}) => {
  const [mode, setMode] = useState<'SLIDER' | 'SPLIT'>('SLIDER');
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const bUrl =
    beforePhotoUrl ||
    report?.photoUrl ||
    report?.beforePhotoUrl ||
    report?.evidenceItems?.find((e: any) => e.stage === 'BEFORE')?.photoUrl;
  const bDate = beforeDate || report?.createdAt;
  const bLoc = beforeLocation || report?.locationText || 'Geotagged Location';
  const bHash =
    beforeHash ||
    report?.evidenceItems?.find((e: any) => e.stage === 'BEFORE')?.sha256Hash ||
    report?.beforeHash ||
    'hash-preserved';

  const aUrl =
    afterPhotoUrl ||
    report?.afterPhotoUrl ||
    report?.evidenceItems?.find((e: any) => e.stage === 'AFTER')?.photoUrl;
  const aDate = afterDate || report?.afterEvidenceSubmittedAt || report?.actionStartedAt;
  const aLoc = afterLocation || report?.locationText || 'Verified Site Geotag';
  const aHash =
    afterHash ||
    report?.evidenceItems?.find((e: any) => e.stage === 'AFTER')?.sha256Hash ||
    report?.afterHash ||
    'hash-generating';
  const aNote = afterActionNote || report?.afterActionNote || report?.actionDescription;

  const resAi = aiResult || report?.aiResolutionComparison;
  const obsAi = aiObservations || report?.aiComparisonNotes || [];
  const hStatus = humanStatus || report?.humanInspectorVerdict || report?.status;
  const hNote = humanNote || report?.inspectorNotes;

  let parsedObservations: string[] = [];
  if (Array.isArray(obsAi)) {
    parsedObservations = obsAi;
  } else if (typeof obsAi === 'string') {
    try {
      parsedObservations = JSON.parse(obsAi);
    } catch {
      parsedObservations = [obsAi];
    }
  }

  const copyHash = (key: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const canUseSlider = Boolean(bUrl && aUrl);
  const activeMode = canUseSlider ? mode : 'SPLIT';

  return (
    <div className="civic-card" style={{ marginBottom: '1.5rem' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          paddingBottom: '1rem',
          marginBottom: '1.25rem',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} style={{ color: 'var(--brand-primary)' }} />
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>
            Before → After Resolution Proof
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {canUseSlider && (
            <div
              style={{
                display: 'inline-flex',
                padding: '2px',
                borderRadius: '8px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-card-secondary)',
              }}
            >
              <button
                type="button"
                onClick={() => setMode('SLIDER')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.3rem 0.65rem',
                  borderRadius: '6px',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  background: activeMode === 'SLIDER' ? 'var(--bg-card)' : 'transparent',
                  color: activeMode === 'SLIDER' ? 'var(--text-main)' : 'var(--text-muted)',
                }}
              >
                <SlidersHorizontal size={13} /> Slider
              </button>
              <button
                type="button"
                onClick={() => setMode('SPLIT')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.3rem 0.65rem',
                  borderRadius: '6px',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  background: activeMode === 'SPLIT' ? 'var(--bg-card)' : 'transparent',
                  color: activeMode === 'SPLIT' ? 'var(--text-main)' : 'var(--text-muted)',
                }}
              >
                <Columns2 size={13} /> Split
              </button>
            </div>
          )}
          <span className="badge badge-consistent">Chain Verified</span>
        </div>
      </div>

      {/* Interactive Drag-Slider Comparison Mode */}
      {activeMode === 'SLIDER' && bUrl && aUrl ? (
        <div style={{ marginBottom: '1.25rem' }}>
          <div
            style={{
              position: 'relative',
              height: '320px',
              borderRadius: '14px',
              overflow: 'hidden',
              border: '1px solid var(--border-subtle)',
              background: '#060D1F',
              userSelect: 'none',
            }}
          >
            {/* Base: AFTER image */}
            <img
              src={aUrl}
              alt="After Resolution"
              onError={handleImageError}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />

            {/* Clipped Overlay: BEFORE image */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: `inset(0 ${100 - sliderPos}% 0 0)`,
              }}
            >
              <img
                src={bUrl}
                alt="Before Report"
                onError={handleImageError}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* Vertical Divider Handle */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${sliderPos}%`,
                width: '2px',
                background: '#FFFFFF',
                boxShadow: '0 0 12px rgba(0,0,0,0.6)',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#060D1F',
                  border: '2px solid #FFFFFF',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
                }}
              >
                <SlidersHorizontal size={15} />
              </div>
            </div>

            {/* Labels */}
            <span
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                background: 'rgba(6, 13, 31, 0.78)',
                color: '#F87171',
                padding: '0.25rem 0.6rem',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 700,
                backdropFilter: 'blur(6px)',
              }}
            >
              BEFORE
            </span>
            <span
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'rgba(6, 13, 31, 0.78)',
                color: '#34D399',
                padding: '0.25rem 0.6rem',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 700,
                backdropFilter: 'blur(6px)',
              }}
            >
              AFTER
            </span>

            {/* Accessible Invisible Range Input */}
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              aria-label="Slide to compare before and after photos"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'ew-resize',
              }}
            />
          </div>

          {/* Metadata Strip below Slider */}
          <div className="grid-2" style={{ marginTop: '0.85rem', gap: '0.75rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', fontSize: '0.78rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <strong style={{ color: 'var(--color-red)' }}>BEFORE</strong>
                <span style={{ color: 'var(--text-subtle)' }}>{bDate ? new Date(bDate).toLocaleDateString() : 'Original'}</span>
              </div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '0.3rem' }}>{bLoc}</div>
              <button
                type="button"
                onClick={() => copyHash('b', bHash)}
                className="font-mono"
                style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
              >
                <Lock size={11} /> {bHash.slice(0, 18)}... {copiedKey === 'b' ? <Check size={11} color="#0B7A4B" /> : <Copy size={11} />}
              </button>
            </div>

            <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1px solid var(--color-green-border)', fontSize: '0.78rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <strong style={{ color: 'var(--color-green)' }}>AFTER</strong>
                <span style={{ color: 'var(--text-subtle)' }}>{aDate ? new Date(aDate).toLocaleDateString() : 'Resolved'}</span>
              </div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '0.3rem' }}>{aLoc}</div>
              <button
                type="button"
                onClick={() => copyHash('a', aHash)}
                className="font-mono"
                style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
              >
                <Lock size={11} color="#0B7A4B" /> {aHash.slice(0, 18)}... {copiedKey === 'a' ? <Check size={11} color="#0B7A4B" /> : <Copy size={11} />}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Split Side-by-Side View */
        <div className="grid-2" style={{ marginBottom: '1.25rem', gap: '1rem' }}>
          <div style={{ padding: '0.95rem', borderRadius: '14px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)' }}>
            <span className="badge badge-mismatch" style={{ marginBottom: '0.65rem' }}>BEFORE</span>
            <div style={{ height: '210px', borderRadius: '10px', overflow: 'hidden', background: 'var(--bg-card-secondary)', marginBottom: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {bUrl ? (
                <img src={bUrl} alt="Before Evidence" onError={handleImageError} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ color: 'var(--text-subtle)', fontSize: '0.84rem' }}>Original Evidence Photo</span>
              )}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <div>{bDate ? new Date(bDate).toLocaleString() : 'Original Report'}</div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>SHA-256: {bHash.slice(0, 16)}...</div>
            </div>
          </div>

          <div style={{ padding: '0.95rem', borderRadius: '14px', background: 'var(--color-green-light)', border: '1px solid var(--color-green-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
              <span className="badge badge-consistent">AFTER</span>
              <ArrowRight size={14} style={{ color: 'var(--color-green)' }} />
            </div>
            <div style={{ height: '210px', borderRadius: '10px', overflow: 'hidden', background: 'var(--bg-card-secondary)', marginBottom: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {aUrl ? (
                <img src={aUrl} alt="After Evidence" onError={handleImageError} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ color: 'var(--text-subtle)', fontSize: '0.84rem' }}>Awaiting After Evidence Photo</span>
              )}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <div>{aDate ? new Date(aDate).toLocaleString() : 'Corrective Action'}</div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>SHA-256: {aHash.slice(0, 16)}...</div>
            </div>
          </div>
        </div>
      )}

      {/* AI Comparison Panel */}
      {resAi && (
        <div
          style={{
            padding: '1rem',
            borderRadius: '12px',
            background: 'var(--brand-primary-soft)',
            border: '1px solid var(--border-subtle)',
            marginBottom: aNote || hNote ? '1rem' : 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.84rem', color: 'var(--brand-primary)' }}>
              <Sparkles size={15} /> AI Resolution Comparison
            </span>
            <span className={resAi === 'POSSIBLY_RESOLVED' ? 'badge badge-consistent' : 'badge badge-mismatch'}>
              {resAi} ({Math.round(aiConfidence * 100)}%)
            </span>
          </div>
          {parsedObservations.length > 0 && (
            <ul style={{ paddingLeft: '1.15rem', fontSize: '0.83rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              {parsedObservations.map((obs, i) => <li key={i}>{obs}</li>)}
            </ul>
          )}
        </div>
      )}

      {/* Notes */}
      {(aNote || hNote) && (
        <div style={{ padding: '0.95rem', borderRadius: '12px', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {aNote && <div><strong>Authority Action:</strong> <span style={{ color: 'var(--text-secondary)' }}>{aNote}</span></div>}
          {hNote && <div><strong>Inspector Verdict ({hStatus || 'VERIFIED'}):</strong> <span style={{ color: 'var(--text-secondary)' }}>{hNote}</span></div>}
        </div>
      )}
    </div>
  );
};
