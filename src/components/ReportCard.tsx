import { MapPin, CheckCircle2, Clock } from 'lucide-react'
import { Report } from '@/types'
import { getCategoryIcon, getCategoryLabel } from './CategoryFilter'
import { formatRelativeTime, shortenAddress } from '@/lib/utils'

interface ReportCardProps {
  report: Report
  onClick: () => void
}

export function ReportCard({ report, onClick }: ReportCardProps) {
  const CategoryIcon = getCategoryIcon(report.category)
  const progress = (report.verifiedCount / 3) * 100

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden border border-gray-100 hover:border-blue-300"
    >
      {report.imageData && (
        <div className="aspect-video overflow-hidden bg-gray-100">
          <img
            src={report.imageData}
            alt={report.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-1">
            <div className="p-2 bg-blue-50 rounded-lg">
              <CategoryIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 font-medium">{getCategoryLabel(report.category)}</p>
            </div>
          </div>
          {report.isVerified && (
            <div className="flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified
            </div>
          )}
        </div>

        <h3 className="font-bold text-gray-900 line-clamp-2 text-lg leading-tight">
          {report.title}
        </h3>

        <p className="text-sm text-gray-600 line-clamp-2">
          {report.description}
        </p>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">{report.desa}, {report.kecamatan}</span>
        </div>

        <div className="pt-3 border-t border-gray-100 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">Verifikasi</span>
            <span className="font-semibold text-gray-700">{report.verifiedCount}/3</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                report.isVerified ? 'bg-green-500' : 'bg-blue-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {formatRelativeTime(report.createdAt)}
          </div>
          <span className="font-mono">{shortenAddress(report.walletAddress)}</span>
        </div>
      </div>
    </div>
  )
}
