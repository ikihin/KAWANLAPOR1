import React from 'react';
import { Input } from './ui/Input';

interface Props {
  value: string;
  onChange(v: string): void;
}

export default function SearchBar({ value, onChange }: Props) {
  return (
    <div className="w-full">
      <Input
        placeholder="Cari judul, deskripsi, lokasi…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
