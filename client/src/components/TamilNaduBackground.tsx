import React from 'react';

/**
 * Full-Viewport Dramatic Dark Cinematic Tamil Nadu Background
 * Combines the golden-hour Tamil Nadu Chennai highways & Indo-Saracenic skyline photo
 * with glowing temple-gold & cyan depth beams and a subtle Gopuram horizon rim.
 */
export const TamilNaduBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="tn-global-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      {/* Full-Bleed Animated Tamil Nadu Golden-Hour Skyline */}
      <div
        className="tn-photo-layer"
        style={{
          position: 'absolute',
          inset: '-4%',
          backgroundImage: "url('/hero_bg.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
        }}
      />

      {/* Adaptive Cinematic Veil */}
      <div className="tn-photo-veil" />

      {/* Neon Cyan & Temple-Gold Cinematic Glow Beams */}
      <div
        className="aurora-orb-1"
        style={{
          position: 'absolute',
          top: '-15%',
          left: '-8%',
          width: '620px',
          height: '620px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, transparent 68%)',
          filter: 'blur(42px)',
        }}
      />
      <div
        className="aurora-orb-2"
        style={{
          position: 'absolute',
          bottom: '-18%',
          right: '-6%',
          width: '660px',
          height: '520px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(251, 191, 36, 0.2) 0%, rgba(217, 119, 6, 0.08) 45%, transparent 72%)',
          filter: 'blur(42px)',
        }}
      />
    </div>
  );
};
