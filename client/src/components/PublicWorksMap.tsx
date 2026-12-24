import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Project } from '../types';

interface PublicWorksMapProps {
  projects: Project[];
  height?: string;
}

const formatINR = (amount: number) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
};

const getPinColor = (progress: number) => {
  if (progress >= 80) return '#0B7A4B';
  if (progress >= 40) return '#0F3D8A';
  return '#D97706';
};

export const PublicWorksMap: React.FC<PublicWorksMapProps> = ({ projects, height = '460px' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [11.1271, 78.6569], // Tamil Nadu geographic center
      zoom: 7,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | MakkalSaantru',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const validProjects = projects.filter(
      (p) => typeof p.latitude === 'number' && typeof p.longitude === 'number' && !Number.isNaN(p.latitude) && !Number.isNaN(p.longitude)
    );

    const bounds: L.LatLngExpression[] = [];

    validProjects.forEach((p) => {
      const color = getPinColor(p.reportedProgress);
      const icon = L.divIcon({
        className: 'dpi-map-pin',
        html: `<div style="
          width: 30px;
          height: 30px;
          border-radius: 50% 50% 50% 0;
          background: ${color};
          transform: rotate(-45deg);
          border: 2.5px solid #ffffff;
          box-shadow: 0 4px 12px rgba(6, 13, 31, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
        "><span style="
          transform: rotate(45deg);
          color: #ffffff;
          font-size: 9px;
          font-weight: 800;
          font-family: Inter, sans-serif;
        ">${p.reportedProgress}%</span></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -28],
      });

      const marker = L.marker([p.latitude, p.longitude], { icon });

      const popupHtml = `
        <div style="font-family: Inter, sans-serif; min-width: 220px; padding: 2px;">
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: ${color}; margin-bottom: 4px;">
            ${p.category}${p.verificationCode ? ` • ${p.verificationCode}` : ''}
          </div>
          <div style="font-size: 13px; font-weight: 700; color: #0B1220; line-height: 1.3; margin-bottom: 4px;">
            ${p.title}
          </div>
          <div style="font-size: 11px; color: #5B687C; margin-bottom: 8px;">
            ${p.location} • <strong>${formatINR(Number(p.budget) || 0)}</strong>
          </div>
          <div style="height: 5px; border-radius: 999px; background: #E5E9F0; overflow: hidden; margin-bottom: 10px;">
            <div style="width: ${p.reportedProgress}%; height: 100%; background: ${color};"></div>
          </div>
          <div style="display: flex; gap: 8px;">
            <a href="/citizen/projects/${p.id}" style="
              flex: 1; text-align: center; padding: 6px 8px; border-radius: 6px;
              border: 1px solid #CBD3DF; color: #0B1220; font-size: 11px; font-weight: 600; text-decoration: none;
            ">Details</a>
            <a href="/citizen/projects/${p.id}/verify" style="
              flex: 1; text-align: center; padding: 6px 8px; border-radius: 6px;
              background: #0F3D8A; color: #FFFFFF; font-size: 11px; font-weight: 600; text-decoration: none;
            ">Verify →</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.addTo(group);
      bounds.push([p.latitude, p.longitude]);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds as L.LatLngBoundsExpression, { padding: [44, 44], maxZoom: 13 });
    }
  }, [projects]);

  return (
    <div
      style={{
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)',
        position: 'relative',
      }}
    >
      <div ref={containerRef} style={{ width: '100%', height }} />
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          zIndex: 500,
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(10px)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '8px',
          padding: '0.4rem 0.7rem',
          fontSize: '0.72rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          color: 'var(--text-main)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0B7A4B' }} /> ≥80%
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0F3D8A' }} /> 40–79%
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#D97706' }} /> &lt;40%
        </span>
      </div>
    </div>
  );
};
