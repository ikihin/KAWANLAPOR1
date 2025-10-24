import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Report } from '@/types'
import { getCategoryLabel } from './CategoryFilter'
import { MapPin } from 'lucide-react'

// Fix Leaflet default marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

interface MapViewProps {
  reports: Report[]
  onReportClick: (report: Report) => void
}

function MapController({ reports }: { reports: Report[] }) {
  const map = useMap()

  useEffect(() => {
    if (reports.length > 0) {
      const bounds = reports
        .filter(r => r.latitude && r.longitude)
        .map(r => [r.latitude!, r.longitude!] as [number, number])

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] })
      }
    }
  }, [reports, map])

  return null
}

export function MapView({ reports, onReportClick }: MapViewProps) {
  const reportsWithCoords = reports.filter(r => r.latitude && r.longitude)

  if (reportsWithCoords.length === 0) {
    return (
      <div className="w-full h-[600px] bg-gray-50 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
        <div className="text-center space-y-3">
          <MapPin className="w-16 h-16 mx-auto text-gray-400" />
          <p className="text-gray-500 font-medium">Tidak ada laporan dengan koordinat</p>
          <p className="text-sm text-gray-400">Laporan dengan koordinat akan ditampilkan di peta</p>
        </div>
      </div>
    )
  }

  // Default center (Indonesia)
  const defaultCenter: [number, number] = [-2.5489, 118.0149]

  return (
    <div className="w-full h-[600px] rounded-xl overflow-hidden shadow-lg border border-gray-200">
      <MapContainer
        center={defaultCenter}
        zoom={5}
        className="w-full h-full"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController reports={reportsWithCoords} />

        {reportsWithCoords.map((report) => (
          <Marker
            key={report.id}
            position={[report.latitude!, report.longitude!]}
            eventHandlers={{
              click: () => onReportClick(report)
            }}
          >
            <Popup>
              <div className="space-y-2 min-w-[200px]">
                <div className="font-bold text-gray-900">{report.title}</div>
                <div className="text-sm text-gray-600 line-clamp-2">{report.description}</div>
                <div className="text-xs text-gray-500">
                  <div>{getCategoryLabel(report.category)}</div>
                  <div className="font-semibold mt-1">
                    Verifikasi: {report.verifiedCount}/3
                  </div>
                </div>
                <button
                  onClick={() => onReportClick(report)}
                  className="w-full mt-2 px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors"
                >
                  Lihat Detail
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
