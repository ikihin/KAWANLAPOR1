import { useState } from 'react'
import { Trophy, Medal, Award } from 'lucide-react'
import { Leaderboard as LeaderboardType } from '@/types'
import { shortenAddress } from '@/lib/utils'

interface LeaderboardProps {
  data: LeaderboardType
}

export function Leaderboard({ data }: LeaderboardProps) {
  const [activeTab, setActiveTab] = useState<'reporters' | 'verifiers'>('reporters')

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <span className="text-2xl">🥇</span>
      case 2:
        return <span className="text-2xl">🥈</span>
      case 3:
        return <span className="text-2xl">🥉</span>
      default:
        return <span className="text-gray-400 font-bold">#{rank}</span>
    }
  }

  const currentData = activeTab === 'reporters' ? data.topReporters : data.topVerifiers

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('reporters')}
          className={`pb-3 px-4 font-semibold transition-colors relative ${
            activeTab === 'reporters'
              ? 'text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Top Pelapor
          </div>
          {activeTab === 'reporters' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('verifiers')}
          className={`pb-3 px-4 font-semibold transition-colors relative ${
            activeTab === 'verifiers'
              ? 'text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Top Verifikator
          </div>
          {activeTab === 'verifiers' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
          )}
        </button>
      </div>

      <div className="space-y-3">
        {currentData.length === 0 ? (
          <div className="text-center py-12">
            <Medal className="w-16 h-16 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">Belum ada data</p>
          </div>
        ) : (
          currentData.map((entry, index) => {
            const rank = index + 1
            const isTopThree = rank <= 3

            return (
              <div
                key={entry.wallet}
                className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${
                  isTopThree
                    ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 shadow-md'
                    : 'bg-white border-gray-200 hover:shadow-md'
                }`}
              >
                <div className="w-12 text-center">
                  {getRankBadge(rank)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
                      {entry.wallet.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="font-mono font-medium text-gray-900">
                      {shortenAddress(entry.wallet)}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">{entry.count}</div>
                  <div className="text-xs text-gray-500">
                    {activeTab === 'reporters' ? 'laporan' : 'verifikasi'}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
