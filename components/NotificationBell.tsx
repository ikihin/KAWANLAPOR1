import React from 'react';
import { ActivityItem } from '../types';

interface Props {
  walletAddress?: string;
  activities: ActivityItem[];
}

export default function NotificationBell({ walletAddress, activities }: Props) {
  const [open, setOpen] = React.useState(false);
  if (!walletAddress) return null;

  const relevant = activities.filter((a) => a.reportOwner === walletAddress && a.actor !== walletAddress);
  const count = relevant.length;

  return (
    <div className="relative">
      <button className="btn btn-outline relative" onClick={() => setOpen((v) => !v)}>
        🔔
        {count > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
            {count}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-auto rounded-md border border-border bg-card p-2 shadow-lg">
          <div className="text-sm font-semibold mb-2">Notifikasi</div>
          <div className="space-y-2">
            {relevant.map((n) => (
              <div key={n.id} className="rounded-md border border-border p-2">
                <div className="text-xs text-gray-400">{new Date(n.createdAt).toLocaleString()}</div>
                <div className="text-sm">{n.message}</div>
              </div>
            ))}
            {relevant.length === 0 && <div className="text-sm text-gray-400">Tidak ada notifikasi.</div>}
          </div>
        </div>
      )}
    </div>
  );
}
