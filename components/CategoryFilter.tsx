import React from 'react';
import { Button } from './ui/Button';

const categories = [
  { id: 'all', label: 'Semua' },
  { id: 'infrastruktur', label: 'Infrastruktur' },
  { id: 'lingkungan', label: 'Lingkungan' },
  { id: 'keamanan', label: 'Keamanan' },
];

interface Props {
  value: string;
  onChange(v: string): void;
}

export default function CategoryFilter({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <Button
          key={c.id}
          variant={value === c.id ? 'primary' : 'outline'}
          className="h-9"
          onClick={() => onChange(c.id)}
        >
          {c.label}
        </Button>
      ))}
    </div>
  );
}
