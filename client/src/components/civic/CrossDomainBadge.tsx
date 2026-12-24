import React from 'react';
import { Layers } from 'lucide-react';

interface CrossDomainBadgeProps {
  primaryDomain?: string;
  relatedDomains?: string[];
  size?: 'sm' | 'md' | 'lg';
}

export const CrossDomainBadge: React.FC<CrossDomainBadgeProps> = ({
  primaryDomain,
  relatedDomains = [],
  size = 'md',
}) => {
  const padding = size === 'sm' ? '0.2rem 0.55rem' : size === 'lg' ? '0.45rem 0.9rem' : '0.3rem 0.7rem';
  const fontSize = size === 'sm' ? '0.7rem' : size === 'lg' ? '0.86rem' : '0.76rem';

  return (
    <span
      className="badge badge-consistent"
      style={{ padding, fontSize, gap: '0.35rem' }}
    >
      <Layers size={size === 'sm' ? 12 : 14} />
      <span>Coordinated Review</span>
      {primaryDomain && relatedDomains.length > 0 && (
        <span style={{ opacity: 0.85, fontWeight: 600 }}>
          ({primaryDomain} + {relatedDomains.join(', ')})
        </span>
      )}
    </span>
  );
};
