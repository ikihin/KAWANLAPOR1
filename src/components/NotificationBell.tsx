import { useState, useEffect, useRef } from 'react'
import { Bell, FileText, Shield, MessageCircle, X } from 'lucide-react'
import { Report } from '@/types'
import { formatRelativeTime, shortenAddress } from '@/lib/utils'

interface Notification {
  id: string
  type: 'verification' | 'comment'
  message: string
  timestamp: string
  reportId: string
}

interface NotificationBellProps {
  walletAddress: string
  reports: Report[]
}

export function NotificationBell({ walletAddress, reports }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Generate notifications for user's reports
    const userReports = reports.filter(r => r.walletAddress === walletAddress)
    const newNotifications: Notification[] = []

    userReports.forEach(report => {
      // Notification for verifications
      report.verifications.forEach((verifier, idx) => {
        if (verifier !== walletAddress) {
          newNotifications.push({
            id: `${report.id}-verification-${idx}`,
            type: 'verification',
            message: `Laporan "${report.title}" diverifikasi oleh ${shortenAddress(verifier)}`,
            timestamp: report.createdAt, // Simplified - in real app track verification time
            reportId: report.id
          })
        }
      })

      // Notification for comments
      report.comments.forEach((comment, idx) => {
        if (comment.walletAddress !== walletAddress) {
          newNotifications.push({
            id: `${report.id}-comment-${idx}`,
            type: 'comment',
            message: `${shortenAddress(comment.walletAddress)} berkomentar di "${report.title}"`,
            timestamp: comment.createdAt,
            reportId: report.id
          })
        }
      })
    })

    // Sort by timestamp (newest first) and limit to 10
    setNotifications(
      newNotifications
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 10)
    )
  }, [reports, walletAddress])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'verification':
        return <Shield className="w-4 h-4 text-green-600" />
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-purple-600" />
    }
  }

  const unreadCount = notifications.length

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Bell className="w-6 h-6 text-gray-700" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-[500px] overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50">
            <h3 className="font-semibold text-gray-900">Notifikasi</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-gray-200 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1">
            {notifications.length === 0 ? (
              <div className="text-center py-12 px-4">
                <Bell className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">Tidak ada notifikasi</p>
                <p className="text-sm text-gray-400 mt-1">
                  Notifikasi akan muncul saat ada aktivitas di laporan Anda
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="flex gap-3">
                      <div className="mt-1">
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 leading-relaxed">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatRelativeTime(notification.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
