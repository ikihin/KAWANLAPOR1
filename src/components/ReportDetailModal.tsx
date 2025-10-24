import { useState } from 'react'
import { X, MapPin, Calendar, Share2, Download, CheckCircle2, Shield, MessageCircle, Send, Loader2 } from 'lucide-react'
import { Report } from '@/types'
import { getCategoryIcon, getCategoryLabel } from './CategoryFilter'
import { formatDate, shortenAddress } from '@/lib/utils'
import { toast } from 'sonner'

interface ReportDetailModalProps {
  report: Report | null
  onClose: () => void
  walletAddress: string | null
  onVerify: (reportId: string) => Promise<void>
  onComment: (reportId: string, text: string) => Promise<void>
}

export function ReportDetailModal({ report, onClose, walletAddress, onVerify, onComment }: ReportDetailModalProps) {
  const [isVerifying, setIsVerifying] = useState(false)
  const [isCommenting, setIsCommenting] = useState(false)
  const [commentText, setCommentText] = useState('')

  if (!report) return null

  const CategoryIcon = getCategoryIcon(report.category)
  const canVerify = walletAddress && 
                    report.walletAddress !== walletAddress && 
                    !report.verifications.includes(walletAddress) &&
                    !report.isVerified

  const handleShare = () => {
    const url = `${window.location.origin}?report=${report.id}`
    navigator.clipboard.writeText(url)
    toast.success('Link laporan disalin ke clipboard!')
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(report, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `laporan-${report.id}.json`
    a.click()
    toast.success('Data laporan berhasil diexport!')
  }

  const handleVerify = async () => {
    if (!canVerify) return
    
    setIsVerifying(true)
    try {
      await onVerify(report.id)
      toast.success(`Verifikasi berhasil! (${report.verifiedCount + 1}/3)`)
    } catch (error: any) {
      toast.error(error.message || 'Gagal memverifikasi laporan')
    } finally {
      setIsVerifying(false)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim() || !walletAddress) return

    setIsCommenting(true)
    try {
      await onComment(report.id, commentText.trim())
      setCommentText('')
      toast.success('Komentar berhasil ditambahkan!')
    } catch (error: any) {
      toast.error(error.message || 'Gagal menambahkan komentar')
    } finally {
      setIsCommenting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <CategoryIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{getCategoryLabel(report.category)}</p>
              {report.isVerified && (
                <div className="flex items-center gap-1 text-green-600 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Terverifikasi
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Share"
            >
              <Share2 className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={handleExport}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Export JSON"
            >
              <Download className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {report.imageData && (
            <img
              src={report.imageData}
              alt={report.title}
              className="w-full rounded-xl max-h-96 object-cover"
            />
          )}

          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">{report.title}</h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{report.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-gray-500">Lokasi</p>
                <p className="font-medium text-gray-900">
                  {report.desa}, {report.kecamatan}<br />
                  {report.kabupaten}, {report.provinsi}
                </p>
                {report.latitude && report.longitude && (
                  <p className="text-xs text-gray-500 mt-1 font-mono">
                    {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-gray-500">Tanggal Dibuat</p>
                <p className="font-medium text-gray-900">{formatDate(report.createdAt)}</p>
                <p className="text-xs text-gray-500 mt-1 font-mono">
                  Oleh: {shortenAddress(report.walletAddress)}
                </p>
              </div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                Status Verifikasi
              </h3>
              <span className="font-bold text-gray-900">{report.verifiedCount}/3</span>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  report.isVerified ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{ width: `${(report.verifiedCount / 3) * 100}%` }}
              />
            </div>

            {report.verifications.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-gray-500">Diverifikasi oleh:</p>
                <div className="flex flex-wrap gap-2">
                  {report.verifications.map((wallet, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-mono font-medium"
                    >
                      {shortenAddress(wallet)}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {canVerify && (
              <button
                onClick={handleVerify}
                disabled={isVerifying}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Memverifikasi...
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    Verifikasi Laporan Ini
                  </>
                )}
              </button>
            )}
          </div>

          <div className="border-t border-gray-200 pt-6 space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-gray-600" />
              Komentar ({report.comments.length})
            </h3>

            {walletAddress && (
              <form onSubmit={handleSubmitComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Tulis komentar..."
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim() || isCommenting}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isCommenting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Kirim
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {report.comments.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Belum ada komentar</p>
              ) : (
                report.comments.map((comment) => (
                  <div key={comment.id} className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {comment.walletAddress.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-mono text-sm font-medium text-gray-700">
                          {shortenAddress(comment.walletAddress)}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-gray-700 pl-10">{comment.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
