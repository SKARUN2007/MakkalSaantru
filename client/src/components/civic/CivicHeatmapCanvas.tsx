import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Satellite, Maximize2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export interface MapCivicReport {
  id: string;
  reportCode: string;
  title: string;
  category: string;
  issueType: string;
  locationText: string;
  latitude: number;
  longitude: number;
  priorityLevel: string;
  actionPriorityScore: number;
  evidenceConfidenceScore: number;
  status: string;
  createdAt: string | Date;
  independentReportCount: number;
  confirmationCount: number;
  isDemoCase?: boolean;
}

export interface HotspotMarkerData {
  hotspotId: string;
  localityName: string;
  centerLat: number;
  centerLong: number;
  reportCount: number;
  independentCitizenCount?: number;
  highPriorityCount: number;
  dominantCategory: string;
  attentionLevel: string;
  explainableReasons: string[];
}

export interface RouteStopMarker {
  sequence: number;
  reportCode: string;
  latitude: number;
  longitude: number;
  category: string;
  issueType: string;
  priorityLevel: string;
  locationText?: string;
}

type MapTileStyle = 'dark' | 'street' | 'satellite';

const TILE_LAYERS: Record<MapTileStyle, { url: string; attribution: string; maxZoom: number }> = {
  dark: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors | MakkalSaantru',
    maxZoom: 19,
  },
  street: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors | MakkalSaantru',
    maxZoom: 19,
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery | MakkalSaantru',
    maxZoom: 18,
  },
};

interface CivicHeatmapCanvasProps {
  reports: MapCivicReport[];
  hotspots?: HotspotMarkerData[];
  routeStops?: RouteStopMarker[];
  displayMode: 'HEATMAP' | 'CLUSTERS' | 'INDIVIDUAL_REPORTS' | 'AREA_SUMMARY';
  selectedCategory?: string;
  focusedHotspot?: HotspotMarkerData | null;
  focusedReport?: MapCivicReport | null;
  height?: string;
  onSelectReport?: (report: MapCivicReport) => void;
  onSelectHotspot?: (hotspot: HotspotMarkerData) => void;
}

export const CivicHeatmapCanvas: React.FC<CivicHeatmapCanvasProps> = ({
  reports,
  hotspots = [],
  routeStops = [],
  displayMode,
  selectedCategory = 'ALL',
  focusedHotspot = null,
  focusedReport = null,
  height = '580px',
  onSelectReport,
  onSelectHotspot,
}) => {
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';

  const [tileStyle, setTileStyle] = useState<MapTileStyle>(isDarkTheme ? 'dark' : 'street');
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const focusLayerRef = useRef<L.LayerGroup | null>(null);
  const navigate = useNavigate();

  // Keep default tile style synced with app theme unless user explicitly chose satellite
  useEffect(() => {
    setTileStyle((prev) => (prev === 'satellite' ? 'satellite' : isDarkTheme ? 'dark' : 'street'));
  }, [isDarkTheme]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const defaultLat = 10.805;
      const defaultLng = 78.692;

      const map = L.map(mapContainerRef.current, {
        center: [defaultLat, defaultLng],
        zoom: 13,
        zoomControl: true,
      });

      const cfg = TILE_LAYERS[tileStyle];
      const tileLayer = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: cfg.maxZoom,
      }).addTo(map);

      const layerGroup = L.layerGroup().addTo(map);
      const focusLayer = L.layerGroup().addTo(map);

      tileLayerRef.current = tileLayer;
      layerGroupRef.current = layerGroup;
      focusLayerRef.current = focusLayer;
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerRef.current = null;
        layerGroupRef.current = null;
        focusLayerRef.current = null;
      }
    };
  }, []);

  // Swap tile layer when user switches Dark / Street / Satellite
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const cfg = TILE_LAYERS[tileStyle];
    const nextLayer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
    nextLayer.bringToBack();
    tileLayerRef.current = nextLayer;
  }, [tileStyle]);

  const fitAllPoints = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (routeStops && routeStops.length > 0) {
      const bounds = L.latLngBounds(routeStops.map((s) => [s.latitude, s.longitude]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
      return;
    }

    const validReports = reports.filter(
      (r) => r.latitude !== null && r.longitude !== null && !isNaN(r.latitude) && !isNaN(r.longitude)
    );
    if (validReports.length > 0) {
      const bounds = L.latLngBounds(validReports.map((r) => [r.latitude, r.longitude]));
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    } else if (hotspots.length > 0) {
      const bounds = L.latLngBounds(hotspots.map((h) => [h.centerLat, h.centerLong]));
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    }
  };

  // Update Data Layers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    const validReports = reports.filter(
      (r) => r.latitude !== null && r.longitude !== null && !isNaN(r.latitude) && !isNaN(r.longitude)
    );

    if (routeStops && routeStops.length > 0) {
      const bounds = L.latLngBounds(routeStops.map((s) => [s.latitude, s.longitude]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
      renderRouteStopsMode(layerGroup, routeStops);
    } else {
      if (!focusedHotspot && !focusedReport && validReports.length > 0) {
        const bounds = L.latLngBounds(validReports.map((r) => [r.latitude, r.longitude]));
        map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
      }

      if (displayMode === 'HEATMAP') {
        renderHeatmapMode(layerGroup, validReports);
      } else if (displayMode === 'CLUSTERS') {
        renderClusterMode(layerGroup, validReports, hotspots);
      } else if (displayMode === 'AREA_SUMMARY') {
        renderAreaSummaryMode(layerGroup, hotspots);
      } else {
        renderIndividualMode(layerGroup, validReports);
      }
    }
  }, [reports, hotspots, routeStops, displayMode, selectedCategory]);

  // Smooth Fly-To when a Hotspot or Report is focused
  useEffect(() => {
    const map = mapInstanceRef.current;
    const focusLayer = focusLayerRef.current;
    if (!map || !focusLayer) return;

    focusLayer.clearLayers();

    if (focusedHotspot) {
      map.flyTo([focusedHotspot.centerLat, focusedHotspot.centerLong], 16, {
        duration: 1.1,
        easeLinearity: 0.25,
      });

      const outerHalo = L.circle([focusedHotspot.centerLat, focusedHotspot.centerLong], {
        radius: 260,
        color: '#FBBF24',
        weight: 2.5,
        dashArray: '6, 6',
        fillColor: '#FBBF24',
        fillOpacity: 0.14,
      });

      const pulseMarker = L.marker([focusedHotspot.centerLat, focusedHotspot.centerLong], {
        icon: L.divIcon({
          className: 'hotspot-focus-pulse',
          html: `
            <div style="position: relative; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">
              <div style="position: absolute; inset: 0; border-radius: 50%; border: 3px solid #FBBF24; animation: civicMapPulse 1.6s ease-out infinite;"></div>
              <div style="width: 14px; height: 14px; border-radius: 50%; background: #FBBF24; box-shadow: 0 0 14px #FBBF24; border: 2px solid #030712;"></div>
            </div>
          `,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        }),
        interactive: false,
      });

      outerHalo.addTo(focusLayer);
      pulseMarker.addTo(focusLayer);
    } else if (focusedReport && !isNaN(focusedReport.latitude) && !isNaN(focusedReport.longitude)) {
      map.flyTo([focusedReport.latitude, focusedReport.longitude], 16, {
        duration: 1.0,
      });
    }
  }, [focusedHotspot, focusedReport]);

  const formatLabel = (raw: string) =>
    raw
      ? raw
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : '';

  // ROUTE STOPS MODE
  const renderRouteStopsMode = (group: L.LayerGroup, stops: RouteStopMarker[]) => {
    const latLngs: L.LatLngTuple[] = [];

    stops.forEach((s) => {
      latLngs.push([s.latitude, s.longitude]);

      const markerColor =
        s.priorityLevel === 'URGENT_REVIEW' ? '#ef4444' : s.priorityLevel === 'HIGH' ? '#f97316' : '#38bdf8';

      const customIcon = L.divIcon({
        className: 'route-stop-marker',
        html: `
          <div style="
            background-color: ${markerColor};
            color: #ffffff;
            width: 34px;
            height: 34px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            font-size: 0.92rem;
            box-shadow: 0 0 16px ${markerColor}99, 0 4px 10px rgba(0,0,0,0.4);
            border: 2.5px solid #ffffff;
          ">
            ${s.sequence}
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker([s.latitude, s.longitude], { icon: customIcon });

      marker.bindPopup(`
        <div style="padding: 0.3rem; font-family: system-ui, sans-serif; min-width: 210px;">
          <div style="font-size: 0.7rem; font-weight: 800; color: #0284c7; text-transform: uppercase; letter-spacing: 0.04em;">
            Stop ${s.sequence} &bull; ${s.reportCode}
          </div>
          <h4 style="font-size: 0.92rem; font-weight: 800; margin: 0.25rem 0; color: #0f172a;">
            ${formatLabel(s.category)} — ${formatLabel(s.issueType)}
          </h4>
          <div style="font-size: 0.78rem; color: #475569;">
            Priority: <strong>${formatLabel(s.priorityLevel)}</strong>
          </div>
          ${s.locationText ? `<div style="font-size: 0.75rem; color: #64748b; margin-top: 0.25rem;">${s.locationText}</div>` : ''}
        </div>
      `);

      group.addLayer(marker);
    });

    if (latLngs.length > 1) {
      const polyline = L.polyline(latLngs, {
        color: '#38bdf8',
        weight: 4,
        opacity: 0.9,
        dashArray: '8, 8',
      });
      group.addLayer(polyline);
    }
  };

  // MODE 1: GLOWING MULTI-RING HEATMAP LAYER
  const renderHeatmapMode = (group: L.LayerGroup, validReports: MapCivicReport[]) => {
    validReports.forEach((r) => {
      const baseRadius = Math.min(48, 16 + (r.actionPriorityScore || 50) * 0.34);
      const isUrgent = r.actionPriorityScore >= 80;
      const isHigh = r.actionPriorityScore >= 55;
      const isMed = r.actionPriorityScore >= 30;

      const coreColor = isUrgent ? '#ef4444' : isHigh ? '#f97316' : isMed ? '#fbbf24' : '#22c55e';

      // Outer atmospheric glow
      L.circle([r.latitude, r.longitude], {
        radius: baseRadius * 16,
        color: 'transparent',
        fillColor: coreColor,
        fillOpacity: 0.16,
        interactive: false,
      }).addTo(group);

      // Inner heat core
      const innerCircle = L.circle([r.latitude, r.longitude], {
        radius: baseRadius * 9,
        color: coreColor,
        weight: 1,
        opacity: 0.35,
        fillColor: coreColor,
        fillOpacity: 0.42,
      });

      innerCircle.bindTooltip(`
        <div style="font-weight: 800; font-size: 0.8rem; color: #0f172a;">
          ${formatLabel(r.category)} Concentration
        </div>
        <div style="font-size: 0.74rem; color: #475569;">
          Priority ${r.actionPriorityScore}/100 &bull; ${r.locationText}
        </div>
      `);

      innerCircle.addTo(group);
    });

    renderIndividualMode(group, validReports);
  };

  // MODE 2: MARKER CLUSTERS
  const renderClusterMode = (
    group: L.LayerGroup,
    validReports: MapCivicReport[],
    hotspotData: HotspotMarkerData[]
  ) => {
    hotspotData.forEach((h) => {
      const clusterColor =
        h.attentionLevel === 'HIGH_ATTENTION' ? '#ef4444' :
        h.attentionLevel === 'HIGH_ACTIVITY' ? '#f97316' :
        '#38bdf8';

      const customIcon = L.divIcon({
        className: 'custom-cluster-marker',
        html: `
          <div style="
            background: radial-gradient(circle at 30% 30%, ${clusterColor}, #0f172a);
            color: #ffffff;
            width: 52px;
            height: 52px;
            border-radius: 50%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            font-size: 1rem;
            box-shadow: 0 0 22px ${clusterColor}aa, 0 4px 14px rgba(0,0,0,0.45);
            border: 2.5px solid #FBBF24;
            cursor: pointer;
          ">
            <span style="line-height: 1;">${h.reportCount}</span>
            <span style="font-size: 0.56rem; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; opacity: 0.9;">Cases</span>
          </div>
        `,
        iconSize: [52, 52],
        iconAnchor: [26, 26],
      });

      const marker = L.marker([h.centerLat, h.centerLong], { icon: customIcon });

      marker.bindPopup(`
        <div style="padding: 0.3rem; font-family: system-ui, sans-serif; max-width: 245px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.4rem; gap: 0.4rem;">
            <span style="font-size: 0.68rem; font-weight: 800; background-color: ${clusterColor}20; color: ${clusterColor}; padding: 0.15rem 0.45rem; border-radius: 4px; text-transform: uppercase;">
              ${formatLabel(h.attentionLevel)}
            </span>
            <span style="font-size: 0.7rem; color: #64748b; font-weight: 700;">250m Zone</span>
          </div>
          <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.25rem 0; color: #0f172a;">${h.localityName}</h4>
          <div style="font-size: 0.78rem; color: #334155; margin-bottom: 0.55rem; line-height: 1.4;">
            <strong>${h.reportCount} Reports</strong> &bull; ${h.highPriorityCount} High Priority<br />
            Primary Issue: <strong>${formatLabel(h.dominantCategory)}</strong>
          </div>
          <button id="btn-hotspot-${h.hotspotId}" style="
            width: 100%;
            padding: 0.45rem;
            background: linear-gradient(135deg, #0f172a, #1e293b);
            color: #fbbf24;
            border: 1px solid #fbbf24;
            border-radius: 6px;
            font-size: 0.76rem;
            font-weight: 800;
            cursor: pointer;
          ">
            Focus Hotspot Intelligence &rarr;
          </button>
        </div>
      `);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-hotspot-${h.hotspotId}`);
        if (btn) {
          btn.onclick = () => {
            if (onSelectHotspot) onSelectHotspot(h);
          };
        }
      });

      marker.addTo(group);
    });

    renderIndividualMode(group, validReports);
  };

  // MODE 3: AREA SUMMARY ZONES
  const renderAreaSummaryMode = (group: L.LayerGroup, hotspotData: HotspotMarkerData[]) => {
    hotspotData.forEach((h) => {
      const zoneColor = h.attentionLevel === 'HIGH_ATTENTION' ? '#ef4444' : '#38bdf8';
      const polygon = L.circle([h.centerLat, h.centerLong], {
        radius: 300,
        color: zoneColor,
        fillColor: zoneColor,
        fillOpacity: 0.2,
        weight: 2,
        dashArray: '5, 5',
      });

      polygon.bindTooltip(
        `
        <div style="font-weight: 800; font-size: 0.82rem; color: #0f172a;">
          ${h.localityName}
        </div>
        <div style="font-size: 0.74rem; color: #334155;">
          ${h.reportCount} Reports (${h.highPriorityCount} High Priority) &bull; ${formatLabel(h.dominantCategory)}
        </div>
      `,
        { permanent: true, direction: 'top' }
      );

      polygon.on('click', () => {
        if (onSelectHotspot) onSelectHotspot(h);
      });

      polygon.addTo(group);
    });
  };

  // MODE 4: INDIVIDUAL REPORT MARKERS
  const renderIndividualMode = (group: L.LayerGroup, validReports: MapCivicReport[]) => {
    validReports.forEach((r) => {
      const pinColor =
        r.priorityLevel === 'URGENT_REVIEW' || r.actionPriorityScore >= 80 ? '#ef4444' :
        r.priorityLevel === 'HIGH' || r.actionPriorityScore >= 55 ? '#f97316' :
        r.priorityLevel === 'MEDIUM' || r.actionPriorityScore >= 30 ? '#eab308' :
        '#22c55e';

      const customPin = L.divIcon({
        className: 'custom-report-pin',
        html: `
          <div style="
            background-color: ${pinColor};
            color: #ffffff;
            width: 30px;
            height: 30px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 12px ${pinColor}99, 0 3px 8px rgba(0,0,0,0.45);
            border: 2px solid #ffffff;
            cursor: pointer;
          ">
            <span style="transform: rotate(45deg); font-size: 0.66rem; font-weight: 900;">${r.actionPriorityScore}</span>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
      });

      const marker = L.marker([r.latitude, r.longitude], { icon: customPin });
      const reportAgeDays = Math.max(0, Math.floor((Date.now() - new Date(r.createdAt).getTime()) / (1000 * 60 * 60 * 24)));

      marker.bindPopup(`
        <div style="padding: 0.35rem; font-family: system-ui, sans-serif; max-width: 265px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.35rem; gap: 0.35rem;">
            <span style="font-size: 0.72rem; font-weight: 800; color: #0284c7; font-family: monospace;">${r.reportCode}</span>
            <span style="font-size: 0.68rem; font-weight: 800; background-color: ${pinColor}20; color: ${pinColor}; padding: 0.15rem 0.45rem; border-radius: 4px;">
              ${formatLabel(r.priorityLevel)} (${r.actionPriorityScore}/100)
            </span>
          </div>

          <h4 style="font-size: 0.92rem; font-weight: 800; margin: 0 0 0.3rem 0; color: #0f172a; line-height: 1.25;">
            ${r.title}
          </h4>

          <div style="font-size: 0.77rem; color: #475569; margin-bottom: 0.6rem; line-height: 1.45;">
            Location: <strong>${r.locationText}</strong><br />
            Category: <strong>${formatLabel(r.category)}</strong> &bull; Age: <strong>${reportAgeDays}d ago</strong><br />
            Status: <span style="font-weight: 700; color: #0f172a;">${formatLabel(r.status)}</span>
          </div>

          <div style="display: flex; gap: 0.4rem;">
            <button id="btn-track-case-${r.id}" style="
              flex: 1;
              padding: 0.42rem;
              background-color: #0f172a;
              color: #fbbf24;
              border: none;
              border-radius: 6px;
              font-size: 0.76rem;
              font-weight: 800;
              cursor: pointer;
            ">
              Track Case &rarr;
            </button>
            <button id="btn-view-case-${r.id}" style="
              flex: 1;
              padding: 0.42rem;
              background-color: #0284c7;
              color: #ffffff;
              border: none;
              border-radius: 6px;
              font-size: 0.76rem;
              font-weight: 800;
              cursor: pointer;
            ">
              Inspector Desk
            </button>
          </div>
        </div>
      `);

      marker.on('popupopen', () => {
        const trackBtn = document.getElementById(`btn-track-case-${r.id}`);
        if (trackBtn) {
          trackBtn.onclick = () => {
            if (onSelectReport) onSelectReport(r);
            navigate(`/track?code=${encodeURIComponent(r.reportCode)}`);
          };
        }
        const viewBtn = document.getElementById(`btn-view-case-${r.id}`);
        if (viewBtn) {
          viewBtn.onclick = () => {
            if (onSelectReport) onSelectReport(r);
            navigate('/authority');
          };
        }
      });

      marker.addTo(group);
    });
  };

  return (
    <div
      className={tileStyle === 'dark' ? 'civic-map-dark' : undefined}
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: '18px',
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)',
        background: '#0b1220',
        boxShadow: isDarkTheme
          ? '0 18px 48px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(251, 191, 36, 0.14)'
          : '0 12px 32px rgba(15, 23, 42, 0.1)',
      }}
    >
      <style>{`
        @keyframes civicMapPulse {
          0% { transform: scale(0.75); opacity: 0.95; }
          100% { transform: scale(2.1); opacity: 0; }
        }
        .civic-map-dark .leaflet-tile-pane {
          filter: invert(100%) hue-rotate(180deg) brightness(90%) contrast(94%) saturate(85%);
        }
        .civic-map-dark .leaflet-container {
          background: #0b1220;
        }
      `}</style>

      {/* Floating Map Style Switcher & Reset View */}
      <div
        style={{
          position: 'absolute',
          top: '14px',
          right: '14px',
          zIndex: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          padding: '0.3rem',
          borderRadius: '12px',
          background: 'rgba(6, 12, 26, 0.84)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
        }}
      >
        {(
          [
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'street', label: 'Street', icon: Sun },
            { id: 'satellite', label: 'Satellite', icon: Satellite },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tileStyle === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTileStyle(item.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.32rem',
                padding: '0.36rem 0.65rem',
                borderRadius: '8px',
                border: active ? '1px solid rgba(251, 191, 36, 0.55)' : '1px solid transparent',
                background: active ? 'rgba(251, 191, 36, 0.16)' : 'transparent',
                color: active ? '#FBBF24' : '#CBD5E1',
                fontSize: '0.73rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={13} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.14)', margin: '0 0.1rem' }} />

        <button
          type="button"
          onClick={fitAllPoints}
          title="Fit all points in view"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.36rem 0.5rem',
            borderRadius: '8px',
            border: '1px solid transparent',
            background: 'transparent',
            color: '#38BDF8',
            cursor: 'pointer',
          }}
        >
          <Maximize2 size={14} />
        </button>
      </div>

      {/* Live Map Coordinates Badge */}
      <div
        style={{
          position: 'absolute',
          bottom: '14px',
          left: '14px',
          zIndex: 500,
          padding: '0.35rem 0.7rem',
          borderRadius: '8px',
          background: 'rgba(6, 12, 26, 0.78)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          color: '#E2E8F0',
          fontSize: '0.72rem',
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          pointerEvents: 'none',
        }}
      >
        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
        <span>
          {reports.length} Mapped Points &bull; {hotspots.length} Active Zones
        </span>
      </div>

      <div ref={mapContainerRef} style={{ width: '100%', height: '100%', zIndex: 1 }} />
    </div>
  );
};
