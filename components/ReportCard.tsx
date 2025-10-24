import React from 'react';
import { Report } from '../types';
import { Button } from './ui/Button';
import { shortenAddress } from '../utils/format';

interface Props {
  report: Report;
  onOpen(r: Report): void;
}

export default function ReportCard({ report, onOpen }: Props) {
  return (
    <div className="card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-gray-400">{report.category}</span>
        {report.isVerified && (
          <span className="rounded bg-emerald-600/20 text-emerald-300 text-xs px-2 py-1">Verified</span>
        )}
      </div>
      <h3 className="text-lg font-semibold">{report.title}</h3>
      <p className="text-sm text-gray-300 line-clamp-3">{report.description}</p>
      <div className="text-xs text-gray-400">
        {report.desa}, {report.kecamatan}, {report.kabupaten}, {report.provinsi}
      </div>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>By {shortenAddress(report.walletAddress)}</span>
        <span>{report.verifiedCount}/3 verifikasi</span>
      </div>
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => onOpen(report)}>Lihat Detail</Button>
      </div>
    </div>
  );
}
