import React, { useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin } from 'lucide-react';
import { VARANASI_CENTER, VARANASI_LOCALITIES } from '../../utils/constants';

const pinIcon = L.divIcon({
  className: 'nd-pin-icon',
  html: `<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;background:#2563EB;border:3px solid #fff;transform:rotate(-45deg);box-shadow:0 3px 10px rgba(15,23,42,0.35);"></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

function ClickSelector({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

function RecenterMap({ center }) {
  const map = useMap();
  if (center && center[0] && center[1]) {
    map.setView(center, map.getZoom(), { animate: true });
  }
  return null;
}

export default function LocationPicker({
  latitude,
  longitude,
  area,
  onLocationChange,
  onAreaChange,
}) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  const tileUrl =
    import.meta.env.VITE_MAP_TILE_URL ||
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  const center = useMemo(() => {
    if (typeof latitude === 'number' && typeof longitude === 'number') {
      return [latitude, longitude];
    }
    return VARANASI_CENTER;
  }, [latitude, longitude]);

  const handleUseCurrentLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser. Click on the map instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onLocationChange(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6))
        );
        setLocating(false);
      },
      () => {
        setGeoError('Location permission denied or unavailable. Please select a Varanasi locality or click the map.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleLocalitySelect = (localityName) => {
    if (onAreaChange) onAreaChange(localityName);
    const found = VARANASI_LOCALITIES.find((l) => l.name === localityName);
    if (found) {
      onLocationChange(found.lat, found.lng);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-civic-200 bg-civic-50 px-3 py-1.5 text-xs font-semibold text-civic-700 hover:bg-civic-100"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            {locating ? 'Detecting GPS...' : 'Use Current Location'}
          </button>

          <select
            value={area || 'Lanka'}
            onChange={(e) => handleLocalitySelect(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="">Select Varanasi Locality...</option>
            {VARANASI_LOCALITIES.map((loc) => (
              <option key={loc.name} value={loc.name}>
                {loc.name}, Varanasi
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 text-civic-600" />
          {latitude && longitude ? (
            <span className="font-mono">
              {latitude}, {longitude}
            </span>
          ) : (
            <span>Click map to drop exact pin</span>
          )}
        </div>
      </div>

      {geoError && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {geoError}
        </p>
      )}

      <div className="h-64 overflow-hidden rounded-xl border border-slate-300">
        <MapContainer
          center={center}
          zoom={13}
          className="h-full w-full"
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url={tileUrl}
          />
          <ClickSelector onSelect={onLocationChange} />
          <RecenterMap center={center} />
          {latitude && longitude && (
            <Marker position={[latitude, longitude]} icon={pinIcon} />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
