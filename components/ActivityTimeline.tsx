import React from 'react';
import { ActivityItem } from '../types';
import { formatDate, shortenAddress } from '../utils/format';

interface Props {
  items: ActivityItem[];
}

export default function ActivityTimeline({ items }: Props) {
  return (
    <div className="space-y-3">
      {items.map((a) => (
        <div key={a.id} className="flex items-start gap-3 p-3 border border-border rounded-md">
          <div className="text-xl">
            {a.type === 'report' ? '📝' : a.type === 'verify' ? '🛡️' : '💬'}
          </div>
          <div className="flex-1">
            <div className="text-sm">
              <span className="text-gray-300">{a.message}</span>
            </div>
            <div className="text-xs text-gray-400">
              {shortenAddress(a.actor)} • {formatDate(a.createdAt)}
            </div>
          </div>
        </div>
      ))}
      {items.length === 0 && <div className="text-sm text-gray-400">Belum ada aktivitas.</div>}
    </div>
  );
}
