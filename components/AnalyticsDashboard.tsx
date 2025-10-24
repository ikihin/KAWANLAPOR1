import React from 'react';
import { Report } from '../types';

interface Props {
  reports: Report[];
}

export default function AnalyticsDashboard({ reports }: Props) {
  const categories = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const r of reports) {
      map.set(r.category, (map.get(r.category) || 0) + 1);
    }
    return Array.from(map.entries()).map(([category, count]) => ({ category, count }));
  }, [reports]);

  const provCounts = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const r of reports) {
      map.set(r.provinsi, (map.get(r.provinsi) || 0) + 1);
    }
    const list = Array.from(map.entries()).map(([prov, count]) => ({ prov, count }));
    const top5 = [...list].sort((a, b) => b.count - a.count).slice(0, 5);
    return { list, top5 };
  }, [reports]);

  const uniqueCats = categories.length;
  const uniqueProv = provCounts.list.length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card p-4">
          <div className="text-xs text-gray-400">Total Kategori</div>
          <div className="text-2xl font-semibold">{uniqueCats}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-gray-400">Total Provinsi</div>
          <div className="text-2xl font-semibold">{uniqueProv}</div>
        </div>
      </div>

      <div className="card p-4">
        <h4 className="font-semibold mb-2">Distribusi Kategori</h4>
        <div className="space-y-2">
          {categories.map((c) => (
            <div key={c.category} className="flex items-center justify-between text-sm">
              <span className="capitalize">{c.category}</span>
              <span>{c.count}</span>
            </div>
          ))}
          {categories.length === 0 && <div className="text-sm text-gray-400">Tidak ada data.</div>}
        </div>
      </div>

      <div className="card p-4">
        <h4 className="font-semibold mb-2">Top 5 Provinsi</h4>
        <div className="space-y-2">
          {provCounts.top5.map((p) => (
            <div key={p.prov} className="flex items-center justify-between text-sm">
              <span>{p.prov}</span>
              <span>{p.count}</span>
            </div>
          ))}
          {provCounts.top5.length === 0 && <div className="text-sm text-gray-400">Tidak ada data.</div>}
        </div>
      </div>
    </div>
  );
}
