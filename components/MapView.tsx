import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Report } from '../types';
import L from 'leaflet';

// Ensure default marker icons work in bundlers
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon as any;

interface Props {
  reports: Report[];
}

export default function MapView({ reports }: Props) {
  const center: [number, number] = [-6.917464, 107.619123];
  const markers = reports.filter((r) => typeof r.latitude === 'number' && typeof r.longitude === 'number');

  return (
    <div className="h-[600px] w-full overflow-hidden rounded-md border border-border">
      <MapContainer center={center} zoom={6} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        {markers.map((r) => (
          <Marker key={r.id} position={[r.latitude as number, r.longitude as number]}>
            <Popup>
              <div className="space-y-1">
                <div className="font-semibold">{r.title}</div>
                <div className="text-xs text-gray-600">{r.category}</div>
                <div className="text-xs">{r.desa}, {r.kecamatan}, {r.kabupaten}, {r.provinsi}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
