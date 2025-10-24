import { MapPin } from 'lucide-react'

interface FilterBarProps {
  provinsi: string
  kabupaten: string
  onProvinsiChange: (value: string) => void
  onKabupatenChange: (value: string) => void
  availableProvinsi: string[]
  availableKabupaten: string[]
}

export function FilterBar({
  provinsi,
  kabupaten,
  onProvinsiChange,
  onKabupatenChange,
  availableProvinsi,
  availableKabupaten
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <MapPin className="w-5 h-5 text-gray-500" />
      
      <select
        value={provinsi}
        onChange={(e) => onProvinsiChange(e.target.value)}
        className="px-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-sm"
      >
        <option value="all">Semua Provinsi</option>
        {availableProvinsi.map(p => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      {provinsi !== 'all' && (
        <select
          value={kabupaten}
          onChange={(e) => onKabupatenChange(e.target.value)}
          className="px-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-sm"
        >
          <option value="all">Semua Kabupaten</option>
          {availableKabupaten.map(k => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
      )}
    </div>
  )
}
