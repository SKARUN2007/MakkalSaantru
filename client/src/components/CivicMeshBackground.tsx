import React from 'react';

interface CivicMeshBackgroundProps {
  variant?: 'hero' | 'compact';
  image?: string;
}

/**
 * Cinematic Tamil Nadu Hero Backdrop
 * Blends real Tamil Nadu twilight infrastructure photography with a
 * directional readability scrim, golden sunset glow, and subtle telemetry grid.
 */
export const CivicMeshBackground: React.FC<CivicMeshBackgroundProps> = ({
  variant = 'hero',
  image = '/hero_bg.png',
}) => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {/* Real Tamil Nadu Photography with Subtle Living Motion */}
      <div
        className="tn-photo-layer"
        style={{
          position: 'absolute',
          inset: '-3%',
          backgroundImage: `url('${image}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 42%',
          opacity: variant === 'hero' ? 0.62 : 0.48,
        }}
      />

      {/* Directional Twilight Readability Scrim (darker on left for crisp text, clearer on right for skyline) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            variant === 'hero'
              ? 'linear-gradient(108deg, rgba(5, 11, 26, 0.92) 0%, rgba(7, 18, 42, 0.74) 48%, rgba(8, 22, 48, 0.48) 100%)'
              : 'linear-gradient(110deg, rgba(5, 11, 26, 0.90) 0%, rgba(7, 18, 42, 0.72) 55%, rgba(8, 22, 48, 0.56) 100%)',
        }}
      />

      {/* Bottom Fade + Warm Temple-Gold Horizon Accent */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(5,11,26,0.25) 0%, transparent 40%, rgba(5,11,26,0.88) 100%), radial-gradient(circle at 82% 28%, rgba(245, 158, 11, 0.22) 0%, transparent 50%)',
        }}
      />

      {/* Fine Architectural Grid Overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />
    </div>
  );
};
