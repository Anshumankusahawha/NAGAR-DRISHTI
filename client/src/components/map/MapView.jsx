import React from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CATEGORY_MAP,
  STATUS_CONFIG,
  VARANASI_CENTER,
} from '../../utils/constants';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';

function createMarkerIcon(category, status) {
  const catColor = CATEGORY_MAP[category]?.color || '#2563EB';
  const statusColor = STATUS_CONFIG[status]?.dot || '#2563EB';
  return L.divIcon({
    className: 'nd-map-marker',
    html: `<div style="position:relative;width:24px;height:24px;border-radius:50%;background:${catColor};border:3px solid #fff;box-shadow:0 2px 8px rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;"><span style="width:8px;height:8px;border-radius:50%;background:${statusColor};border:1.5px solid #fff;"></span></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export default function MapView({
  complaints = [],
  showHeatmap = false,
  heightClass = 'h-[520px]',
  canViewPrivateDetails = false,
}) {
  const tileUrl =
    import.meta.env.VITE_MAP_TILE_URL ||
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  const mappable = complaints.filter(
    (c) =>
      typeof c.location?.latitude === 'number' &&
      typeof c.location?.longitude === 'number'
  );

  return (
    <div className={`${heightClass} overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm`}>
      <MapContainer center={VARANASI_CENTER} zoom={12} className="h-full w-full">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url={tileUrl}
        />

        {showHeatmap &&
          mappable.map((c) => {
            const radius =
              c.severity === 'critical'
                ? 550
                : c.severity === 'high'
                ? 420
                : 280;
            const color =
              c.severity === 'critical'
                ? '#DC2626'
                : c.severity === 'high'
                ? '#EA580C'
                : '#2563EB';
            return (
              <Circle
                key={`heat-${c.complaintId}`}
                center={[c.location.latitude, c.location.longitude]}
                radius={radius}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.18,
                  weight: 1,
                }}
              />
            );
          })}

        {mappable.map((c) => (
          <Marker
            key={c.complaintId}
            position={[c.location.latitude, c.location.longitude]}
            icon={createMarkerIcon(c.category, c.status)}
          >
            <Popup>
              <div className="min-w-[210px] space-y-2 p-0.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-civic-700">
                    {c.complaintId}
                  </span>
                  <PriorityBadge severity={c.severity} />
                </div>
                <p className="font-semibold text-navy-900">{c.title}</p>
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={c.status} />
                  <span className="text-[11px] text-slate-500">
                    {c.location?.area || 'Varanasi'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Dept: {c.departmentName || CATEGORY_MAP[c.category]?.dept}
                </p>
                {canViewPrivateDetails ? (
                  <Link
                    to={`/complaints/${c.complaintId}`}
                    className="mt-1 inline-block font-semibold text-civic-600 hover:underline"
                  >
                    Open Complaint Details →
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="mt-1 inline-block text-[11px] font-medium text-slate-500 hover:text-civic-600"
                  >
                    Sign in to track private details →
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
