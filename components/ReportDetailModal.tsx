import React from 'react';
import { Report } from '../types';
import { Button } from './ui/Button';
import { shortenAddress, formatDate } from '../utils/format';
import { addComment, verifyReport } from '../utils/api';
import { toast } from 'sonner';

interface Props {
  report: Report | null;
  onClose(): void;
  walletAddress?: string;
  onUpdated(r: Report): void;
}

export default function ReportDetailModal({ report, onClose, walletAddress, onUpdated }: Props) {
  const [commentText, setCommentText] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [verifying, setVerifying] = React.useState(false);

  if (!report) return null;

  const canVerify = !!walletAddress &&
    !report.isVerified &&
    walletAddress !== report.walletAddress &&
    !report.verifications.includes(walletAddress);

  const handleVerify = async () => {
    if (!walletAddress) {
      toast.error('Silakan connect wallet');
      return;
    }
    setVerifying(true);
    try {
      const updated = await verifyReport(report.id, walletAddress);
      toast.success(`Verifikasi berhasil! (${updated.verifiedCount}/3)`);
      onUpdated(updated);
    } catch (e: any) {
      toast.error(e?.message || 'Gagal verifikasi');
    } finally {
      setVerifying(false);
    }
  };

  const handleAddComment = async () => {
    if (!walletAddress) {
      toast.error('Silakan connect wallet');
      return;
    }
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const updated = await addComment(report.id, walletAddress, commentText.trim());
      setCommentText('');
      toast.success('Komentar berhasil ditambahkan!');
      onUpdated(updated);
    } catch (e: any) {
      toast.error(e?.message || 'Gagal menambahkan komentar');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.min((report.verifiedCount / 3) * 100, 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="card w-full max-w-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-wide text-gray-400">{report.category}</span>
            {report.isVerified && (
              <span className="rounded bg-emerald-600/20 text-emerald-300 text-xs px-2 py-1">Verified</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigator.share?.({ title: report.title, text: report.description }).catch(() => {})}>Share</Button>
            <Button variant="outline" onClick={() => {
              const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = `${report.id}.json`; a.click();
              URL.revokeObjectURL(url);
            }}>Export JSON</Button>
            <Button variant="outline" onClick={onClose}>Tutup</Button>
          </div>
        </div>

        {report.imageData && (
          <img src={report.imageData} alt={report.title} className="w-full max-h-80 object-cover rounded-md border border-border" />
        )}

        <div>
          <h3 className="text-2xl font-semibold">{report.title}</h3>
          <p className="mt-2 text-gray-200">{report.description}</p>
          <div className="mt-3 text-sm text-gray-400">
            <div>Lokasi: {report.desa}, {report.kecamatan}, {report.kabupaten}, {report.provinsi}</div>
            <div>Dibuat: {formatDate(report.createdAt)}</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Status Verifikasi</span>
            <span>{report.verifiedCount}/3</span>
          </div>
          <div className="h-2 w-full rounded bg-muted overflow-hidden">
            <div className="h-full bg-primary" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="text-xs text-gray-400">
            Verifiers: {report.verifications.length === 0 ? '—' : report.verifications.map(shortenAddress).join(', ')}
          </div>
          {canVerify && (
            <div className="pt-1">
              <Button onClick={handleVerify} disabled={verifying}>
                {verifying ? 'Memverifikasi…' : 'Verifikasi Laporan Ini'}
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h4 className="text-lg font-semibold">Komentar</h4>
          <div className="flex items-start gap-2">
            <textarea
              placeholder="Tulis komentar…"
              className="flex-1 rounded-md border border-border bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <Button onClick={handleAddComment} disabled={submitting}>Kirim</Button>
          </div>
          <div className="space-y-2 max-h-64 overflow-auto pr-2">
            {report.comments.map((c) => (
              <div key={c.id} className="rounded-md border border-border p-3">
                <div className="text-xs text-gray-400 mb-1">
                  {shortenAddress(c.walletAddress)} • {formatDate(c.createdAt)}
                </div>
                <div className="text-sm">{c.text}</div>
              </div>
            ))}
            {report.comments.length === 0 && (
              <div className="text-sm text-gray-400">Belum ada komentar.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
