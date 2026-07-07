import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MOCK_ISSUES } from '../utils/api';
import { MapPin, Filter, X, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const STATUS_COLORS = {
  pending: '#FFB800',
  in_progress: '#00D4FF',
  escalated: '#FF6B35',
  resolved: '#00D97E',
  critical_neglect: '#FF3B5C',
  assigned: '#7B61FF'
};

const CATEGORY_ICONS = { pothole: '🕳️', garbage: '🗑️', streetlight: '💡', water_leak: '💧', sewage: '🚰', encroachment: '🚧', noise: '📢', traffic: '🚦', other: '⚠️' };

function createIssueIcon(issue) {
  const color = STATUS_COLORS[issue.status] || '#6B7A99';
  const emoji = CATEGORY_ICONS[issue.category] || '⚠️';
  const size = issue.priority === 'critical' ? 44 : issue.priority === 'high' ? 38 : 32;
  const isPulsing = ['critical_neglect', 'pending'].includes(issue.status);

  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative;width:${size}px;height:${size}px">
        ${isPulsing ? `<div style="position:absolute;inset:-4px;border-radius:50%;background:${color};opacity:0.2;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite"></div>` : ''}
        <div style="
          width:${size}px;height:${size}px;border-radius:50%;
          background:#141B2D;
          border:2.5px solid ${color};
          display:flex;align-items:center;justify-content:center;
          font-size:${size * 0.45}px;
          box-shadow:0 0 12px ${color}55;
          position:relative;z-index:1;
        ">${emoji}</div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

function IssueMarkers({ issues }) {
  const map = useMap();

  useEffect(() => {
    if (!window.L || !window.L.markerClusterGroup) return;
    const markers = window.L.markerClusterGroup({
      maxClusterRadius: 60,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        return L.divIcon({
          html: `<div style="
            width:44px;height:44px;border-radius:50%;
            background:rgba(0,212,255,0.15);
            border:2px solid rgba(0,212,255,0.4);
            display:flex;align-items:center;justify-content:center;
            font-size:14px;font-weight:700;color:#00D4FF;
            backdrop-filter:blur(4px);
          ">${count}</div>`,
          className: '',
          iconSize: [44, 44]
        });
      }
    });

    issues.forEach(issue => {
      const [lng, lat] = issue.location.coordinates;
      const marker = L.marker([lat, lng], { icon: createIssueIcon(issue) });
      const color = STATUS_COLORS[issue.status];
      const timeAgo = formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true });

      marker.bindPopup(`
        <div style="font-family:'DM Sans',sans-serif;min-width:220px">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:20px">${CATEGORY_ICONS[issue.category] || '⚠️'}</span>
            <div>
              <div style="font-weight:600;font-size:13px;color:#E8EAF0;line-height:1.3">${issue.title}</div>
              <div style="font-size:11px;color:#6B7A99">${timeAgo}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
            <span style="font-size:10px;padding:2px 8px;border-radius:20px;background:${color}22;color:${color};border:1px solid ${color}44">
              ${issue.status.replace('_',' ').toUpperCase()}
            </span>
            <span style="font-size:10px;padding:2px 8px;border-radius:20px;background:#1E2A42;color:#6B7A99">
              ${issue.priority.toUpperCase()}
            </span>
          </div>
          <div style="font-size:11px;color:#6B7A99;margin-bottom:8px">📍 ${issue.location.address || 'Location available'}</div>
          ${issue.escalationLevel > 0 ? `<div style="font-size:11px;color:#FF6B35;margin-bottom:8px">⚡ Escalation Level ${issue.escalationLevel}</div>` : ''}
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span style="font-size:11px;color:#6B7A99">👍 ${issue.voteCount || 0} votes</span>
            <a href="/issue/${issue._id}" style="font-size:11px;color:#00D4FF;font-weight:600">View Details →</a>
          </div>
        </div>
      `, { maxWidth: 280 });

      markers.addLayer(marker);
    });

    map.addLayer(markers);
    return () => map.removeLayer(markers);
  }, [issues, map]);

  return null;
}

function FallbackMarkers({ issues }) {
  const map = useMap();

  useEffect(() => {
    const leafletMarkers = [];
    issues.forEach(issue => {
      const [lng, lat] = issue.location.coordinates;
      const marker = L.marker([lat, lng], { icon: createIssueIcon(issue) });
      const color = STATUS_COLORS[issue.status];
      const timeAgo = formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true });
      marker.bindPopup(`
        <div style="font-family:'DM Sans',sans-serif;min-width:220px">
          <div style="font-weight:600;font-size:13px;color:#E8EAF0;margin-bottom:6px">${CATEGORY_ICONS[issue.category] || '⚠️'} ${issue.title}</div>
          <span style="font-size:10px;padding:2px 8px;border-radius:20px;background:${color}22;color:${color};border:1px solid ${color}44">
            ${issue.status.replace('_',' ').toUpperCase()}
          </span>
          <div style="font-size:11px;color:#6B7A99;margin-top:6px">📍 ${issue.location.address || ''}</div>
          <div style="font-size:11px;color:#6B7A99">${timeAgo}</div>
          <a href="/issue/${issue._id}" style="font-size:11px;color:#00D4FF;font-weight:600">View Details →</a>
        </div>
      `, { maxWidth: 280 });
      marker.addTo(map);
      leafletMarkers.push(marker);
    });
    return () => leafletMarkers.forEach(m => m.remove());
  }, [issues, map]);

  return null;
}

const CATEGORIES = ['all', 'pothole', 'garbage', 'streetlight', 'water_leak', 'sewage', 'traffic'];
const STATUSES = ['all', 'pending', 'in_progress', 'escalated', 'resolved', 'critical_neglect'];

export default function MapView() {
  const [issues, setIssues] = useState(MOCK_ISSUES);
  const [filtered, setFiltered] = useState(MOCK_ISSUES);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ category: 'all', status: 'all' });
  const [selectedIssue, setSelectedIssue] = useState(null);
  const hasCluster = typeof window !== 'undefined' && window.L?.markerClusterGroup;

  useEffect(() => {
    let result = issues;
    if (filters.category !== 'all') result = result.filter(i => i.category === filters.category);
    if (filters.status !== 'all') result = result.filter(i => i.status === filters.status);
    setFiltered(result);
  }, [filters, issues]);

  const center = [13.0827, 80.2707]; // Chennai

  return (
    <div className="h-screen flex flex-col" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between z-10 border-b glass" style={{ borderColor: '#1E2A42' }}>
        <div className="flex items-center gap-2">
          <MapPin size={18} style={{ color: '#00D4FF' }} />
          <h1 className="font-heading font-bold text-lg" style={{ color: '#E8EAF0' }}>Live Issue Map</h1>
          <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(0,217,126,0.1)', color: '#00D97E', border: '1px solid rgba(0,217,126,0.3)' }}>
            🟢 {filtered.length} Active
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all"
            style={{ background: '#141B2D', border: '1px solid #1E2A42', color: '#6B7A99' }}
          >
            <Filter size={14} />
            Filters
          </button>
          <Link to="/report" className="btn-primary text-sm px-3 py-1.5">
            + Report
          </Link>
        </div>
      </div>

      {/* Filter Panel */}
      {filterOpen && (
        <div className="px-4 py-3 border-b flex flex-wrap gap-4 items-center" style={{ background: '#141B2D', borderColor: '#1E2A42' }}>
          <div>
            <p className="text-xs mb-1.5" style={{ color: '#6B7A99' }}>Category</p>
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setFilters(f => ({ ...f, category: c }))}
                  className="px-2 py-1 rounded-lg text-xs transition-all capitalize"
                  style={{
                    background: filters.category === c ? '#00D4FF22' : '#0F1629',
                    color: filters.category === c ? '#00D4FF' : '#6B7A99',
                    border: `1px solid ${filters.category === c ? '#00D4FF44' : '#1E2A42'}`
                  }}>
                  {c === 'all' ? 'All' : c.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs mb-1.5" style={{ color: '#6B7A99' }}>Status</p>
            <div className="flex flex-wrap gap-1">
              {STATUSES.map(s => (
                <button key={s} onClick={() => setFilters(f => ({ ...f, status: s }))}
                  className="px-2 py-1 rounded-lg text-xs transition-all capitalize"
                  style={{
                    background: filters.status === s ? '#7B61FF22' : '#0F1629',
                    color: filters.status === s ? '#7B61FF' : '#6B7A99',
                    border: `1px solid ${filters.status === s ? '#7B61FF44' : '#1E2A42'}`
                  }}>
                  {s === 'all' ? 'All' : s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-20 left-4 z-[1000] rounded-xl p-3 glass" style={{ border: '1px solid #1E2A42' }}>
        <p className="text-xs font-medium mb-2" style={{ color: '#6B7A99' }}>STATUS LEGEND</p>
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <div key={status} className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full" style={{ background: color }} />
            <span className="text-xs capitalize" style={{ color: '#6B7A99' }}>{status.replace('_', ' ')}</span>
          </div>
        ))}
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer
          center={center}
          zoom={13}
          style={{ width: '100%', height: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FallbackMarkers issues={filtered} />
        </MapContainer>
      </div>
    </div>
  );
}
