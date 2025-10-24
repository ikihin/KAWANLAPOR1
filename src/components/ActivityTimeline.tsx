import { FileText, Shield, MessageCircle } from 'lucide-react'
import { Activity } from '@/types'
import { formatRelativeTime, shortenAddress } from '@/lib/utils'

interface ActivityTimelineProps {
  activities: Activity[]
}

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  const getIcon = (type: Activity['type']) => {
    switch (type) {
      case 'report':
        return <FileText className="w-5 h-5" />
      case 'verification':
        return <Shield className="w-5 h-5" />
      case 'comment':
        return <MessageCircle className="w-5 h-5" />
    }
  }

  const getIconBg = (type: Activity['type']) => {
    switch (type) {
      case 'report':
        return 'bg-blue-100 text-blue-600'
      case 'verification':
        return 'bg-green-100 text-green-600'
      case 'comment':
        return 'bg-purple-100 text-purple-600'
    }
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Belum ada aktivitas</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div key={activity.id} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className={`p-2.5 rounded-full ${getIconBg(activity.type)}`}>
              {getIcon(activity.type)}
            </div>
            {index < activities.length - 1 && (
              <div className="w-0.5 h-full bg-gray-200 my-2" />
            )}
          </div>

          <div className="flex-1 bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="text-gray-900 font-medium">{activity.description}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                  <span className="font-mono">{shortenAddress(activity.walletAddress)}</span>
                  <span>•</span>
                  <span>{formatRelativeTime(activity.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
