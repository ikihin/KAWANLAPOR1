import React from 'react';
import { Select } from './ui/Select';

const provOptions = [
  { value: 'all', label: 'Semua Provinsi' },
  { value: 'Jawa Barat', label: 'Jawa Barat' },
  { value: 'DKI Jakarta', label: 'DKI Jakarta' },
  { value: 'Jawa Tengah', label: 'Jawa Tengah' },
];

const kabByProv: Record<string, { value: string; label: string }[]> = {
  'Jawa Barat': [
    { value: 'all', label: 'Semua Kabupaten/Kota' },
    { value: 'Bandung', label: 'Bandung' },
    { value: 'Bogor', label: 'Bogor' },
    { value: 'Bekasi', label: 'Bekasi' },
  ],
  'DKI Jakarta': [
    { value: 'all', label: 'Semua Kabupaten/Kota' },
    { value: 'Jakarta Selatan', label: 'Jakarta Selatan' },
    { value: 'Jakarta Utara', label: 'Jakarta Utara' },
  ],
  'Jawa Tengah': [
    { value: 'all', label: 'Semua Kabupaten/Kota' },
    { value: 'Semarang', label: 'Semarang' },
    { value: 'Solo', label: 'Solo' },
  ],
};

interface Props {
  provinsi: string;
  kabupaten: string;
  onProvChange(v: string): void;
  onKabChange(v: string): void;
}

export default function FilterBar({ provinsi, kabupaten, onProvChange, onKabChange }: Props) {
  const kabOptions = provinsi === 'all' ? [{ value: 'all', label: 'Semua Kabupaten/Kota' }] : (kabByProv[provinsi] || [{ value: 'all', label: 'Semua Kabupaten/Kota' }]);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Select label="Provinsi" value={provinsi} onChange={(e) => onProvChange(e.target.value)} options={provOptions} />
      <Select label="Kabupaten/Kota" value={kabupaten} onChange={(e) => onKabChange(e.target.value)} options={kabOptions} />
    </div>
  );
}
