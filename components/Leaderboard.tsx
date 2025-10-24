import React from 'react';
import { LeaderboardData } from '../types';
import { shortenAddress } from '../utils/format';

interface Props {
  data: LeaderboardData | null;
}

export default function Leaderboard({ data }: Props) {
  const [tab, setTab] = React.useState<'reporters' | 'verifiers'>('reporters');
  if (!data) return <div className="text-sm text-gray-400">Loading…</div>;
  const rows = tab === 'reporters' ? data.topReporters : data.topVerifiers;
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button className={`btn ${tab === 'reporters' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('reporters')}>Top Reporters</button>
        <button className={`btn ${tab === 'verifiers' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('verifiers')}>Top Verifiers</button>
      </div>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={r.wallet} className="flex items-center justify-between border border-border rounded-md p-3">
            <div className="flex items-center gap-3">
              <div className="w-8 text-center">
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
              </div>
              <div className="text-sm">{shortenAddress(r.wallet)}</div>
            </div>
            <div className="text-sm text-gray-300">{r.count}</div>
          </div>
        ))}
        {rows.length === 0 && <div className="text-sm text-gray-400">Belum ada data.</div>}
      </div>
    </div>
  );
}
