import React, { useEffect, useMemo, useState } from 'react'
import { Toaster, toast } from 'sonner'

// Types
export interface CommentItem {
  id: string
  walletAddress: string
  text: string
  createdAt: string
}

export interface Report {
  id: string
  title: string
  description: string
  category: string
  desa: string
  kecamatan: string
  kabupaten: string
  provinsi: string
  latitude?: number
  longitude?: number
  imageData?: string
  walletAddress: string
  verifications: string[]
  verifiedCount: number
  isVerified: boolean
  createdAt: string
  comments: CommentItem[]
}

export type Activity = {
  id: string
  type: 'report' | 'verify' | 'comment'
  walletAddress: string
  description: string
  timestamp: string
}

export function App(): JSX.Element {
  const [reports, setReports] = useState<Report[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [leaderboard, setLeaderboard] = useState<any>(null)

  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)

  const [walletAddress, setWalletAddress] = useState<string | undefined>()
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [verifyingReportId, setVerifyingReportId] = useState<string | undefined>()

  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterProvinsi, setFilterProvinsi] = useState<string>('all')
  const [filterKabupaten, setFilterKabupaten] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list')
  const [activeTab, setActiveTab] = useState<'reports' | 'activity' | 'leaderboard' | 'analytics'>('reports')

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        setIsLoading(true)
        const res = await fetch('/make-server-54870fc4/reports')
        const data = await res.json()
        if (data.success) setReports(data.reports)
      } catch (e: any) {
        setError(e?.message ?? 'Failed to load reports')
      } finally {
        setIsLoading(false)
      }
    }
    fetchInitial()
  }, [])

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchesCategory = filterCategory === 'all' || r.category === filterCategory
      const matchesStatus =
        filterStatus === 'all' || (filterStatus === 'verified' ? r.isVerified : !r.isVerified)
      const matchesProv = filterProvinsi === 'all' || r.provinsi === filterProvinsi
      const matchesKab = filterKabupaten === 'all' || r.kabupaten === filterKabupaten
      const q = searchQuery.trim().toLowerCase()
      const matchesQuery =
        q.length === 0 ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.desa.toLowerCase().includes(q) ||
        r.kecamatan.toLowerCase().includes(q) ||
        r.kabupaten.toLowerCase().includes(q) ||
        r.provinsi.toLowerCase().includes(q)
      return matchesCategory && matchesStatus && matchesProv && matchesKab && matchesQuery
    })
  }, [reports, filterCategory, filterStatus, filterProvinsi, filterKabupaten, searchQuery])

  return (
    <div className="min-h-screen">
      <Toaster richColors />
      <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="font-bold text-xl">KawanLapor</div>
          <div className="flex items-center gap-3">
            {/* NotificationBell (when wallet) */}
            {walletAddress && (
              <button className="relative inline-flex items-center">
                <span className="i-lucide-bell w-5 h-5" />
                <span className="absolute -top-1 -right-1 text-xs bg-red-500 text-white rounded-full px-1">0</span>
              </button>
            )}
            {/* PhantomWallet placeholder */}
            {!walletAddress ? (
              <button
                className="px-3 py-1.5 rounded bg-black text-white"
                onClick={() => setWalletAddress('DemoWallet111...abcd')}
              >
                Connect Phantom
              </button>
            ) : (
              <button
                className="px-3 py-1.5 rounded border"
                onClick={() => setWalletAddress(undefined)}
              >
                {walletAddress} · Disconnect
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {/* Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Laporan" value={reports.length} />
          <StatCard label="Verified" value={reports.filter((r) => r.isVerified).length} />
          <StatCard label="Pending" value={reports.filter((r) => !r.isVerified).length} />
          <StatCard label="Kontributor" value={new Set(reports.map((r) => r.walletAddress)).size} />
        </section>

        {/* Tabs */}
        <div className="mt-6 flex gap-2 border-b">
          {['reports', 'activity', 'leaderboard', 'analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-3 py-2 -mb-px border-b-2 ${
                activeTab === tab ? 'border-black font-medium' : 'border-transparent text-gray-500'
              }`}
            >
              {tab === 'reports' && 'Laporan'}
              {tab === 'activity' && 'Aktivitas'}
              {tab === 'leaderboard' && 'Leaderboard'}
              {tab === 'analytics' && 'Analytics'}
            </button>
          ))}
        </div>

        {activeTab === 'reports' && (
          <section className="mt-6 space-y-4">
            {/* Action bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  className={`px-2 py-1 rounded border ${viewMode === 'list' ? 'bg-black text-white' : ''}`}
                  onClick={() => setViewMode('list')}
                >
                  List
                </button>
                <button
                  className={`px-2 py-1 rounded border ${viewMode === 'map' ? 'bg-black text-white' : ''}`}
                  onClick={() => setViewMode('map')}
                >
                  Map
                </button>
              </div>
              <button
                className="px-3 py-1.5 rounded bg-indigo-600 text-white disabled:opacity-50"
                disabled={!walletAddress}
                onClick={() => setIsModalOpen(true)}
              >
                Buat Laporan
              </button>
            </div>

            {/* Filters (simple placeholders) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <input
                placeholder="Search..."
                className="border rounded px-3 py-2"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select className="border rounded px-3 py-2" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                <option value="all">All Categories</option>
                <option value="infrastruktur">Infrastruktur</option>
                <option value="lingkungan">Lingkungan</option>
                <option value="keamanan">Keamanan</option>
              </select>
              <select className="border rounded px-3 py-2" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="all">All Status</option>
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
              </select>
              <div className="flex gap-2">
                <select className="border rounded px-3 py-2" value={filterProvinsi} onChange={(e) => setFilterProvinsi(e.target.value)}>
                  <option value="all">All Provinsi</option>
                  {/* TODO populate */}
                </select>
                <select className="border rounded px-3 py-2" value={filterKabupaten} onChange={(e) => setFilterKabupaten(e.target.value)}>
                  <option value="all">All Kabupaten</option>
                  {/* TODO populate */}
                </select>
              </div>
            </div>

            {viewMode === 'list' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredReports.map((r) => (
                  <div key={r.id} className="border rounded p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm uppercase text-gray-500">{r.category}</span>
                      {r.isVerified && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Verified</span>}
                    </div>
                    <div className="font-medium">{r.title}</div>
                    <div className="text-sm text-gray-600 line-clamp-2">{r.description}</div>
                    <div className="text-xs text-gray-500">{r.desa}, {r.kecamatan}, {r.kabupaten}, {r.provinsi}</div>
                    <div className="text-xs">Progress: {r.verifiedCount}/3</div>
                    <div className="flex items-center justify-between">
                      <button className="text-indigo-600 text-sm" onClick={() => setSelectedReport(r)}>Detail</button>
                      {walletAddress && !r.isVerified && r.walletAddress !== walletAddress && !r.verifications.includes(walletAddress) && (
                        <button
                          className="text-sm border rounded px-2 py-1"
                          onClick={async () => {
                            try {
                              setVerifyingReportId(r.id)
                              const res = await fetch('/make-server-54870fc4/verify', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ reportId: r.id, walletAddress })
                              })
                              const data = await res.json()
                              if (data.success) {
                                setReports((prev) => prev.map((x) => (x.id === r.id ? data.report : x)))
                                toast.success(`Verifikasi berhasil! (${data.report.verifiedCount}/3)`) 
                              } else {
                                toast.error(data.error || 'Gagal verifikasi')
                              }
                            } catch (e: any) {
                              toast.error(e?.message ?? 'Gagal verifikasi')
                            } finally {
                              setVerifyingReportId(undefined)
                            }
                          }}
                          disabled={verifyingReportId === r.id}
                        >
                          Verifikasi
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border rounded h-[480px] flex items-center justify-center text-gray-500">
                Map view placeholder
              </div>
            )}
          </section>
        )}

        {activeTab === 'activity' && (
          <section className="mt-6">
            <div className="space-y-3">
              {activities.map((a) => (
                <div key={a.id} className="flex items-center gap-3 border rounded p-3">
                  <span className="text-xl">{a.type === 'report' ? '📝' : a.type === 'verify' ? '🛡️' : '💬'}</span>
                  <div className="text-sm">
                    <div className="font-medium">{a.description}</div>
                    <div className="text-gray-500">{a.walletAddress} · {new Date(a.timestamp).toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'leaderboard' && (
          <section className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded p-3">
                <div className="font-medium mb-2">Top Reporters</div>
                <div className="space-y-2">
                  {leaderboard?.reporters?.slice(0, 10).map((x: any, idx: number) => (
                    <div key={x.wallet} className="flex items-center justify-between text-sm">
                      <span>
                        <strong className="mr-2">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}</strong>
                        {x.wallet}
                      </span>
                      <span>{x.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border rounded p-3">
                <div className="font-medium mb-2">Top Verifiers</div>
                <div className="space-y-2">
                  {leaderboard?.verifiers?.slice(0, 10).map((x: any, idx: number) => (
                    <div key={x.wallet} className="flex items-center justify-between text-sm">
                      <span>
                        <strong className="mr-2">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}</strong>
                        {x.wallet}
                      </span>
                      <span>{x.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'analytics' && (
          <section className="mt-6">
            <AnalyticsSection reports={reports} />
          </section>
        )}
      </main>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border p-3">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  )
}

function AnalyticsSection({ reports }: { reports: Report[] }) {
  const categories = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of reports) {
      map.set(r.category, (map.get(r.category) ?? 0) + 1)
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])
  }, [reports])

  const provinces = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of reports) {
      map.set(r.provinsi, (map.get(r.provinsi) ?? 0) + 1)
    }
    const arr = Array.from(map.entries()).sort((a, b) => b[1] - a[1])
    return { total: arr.length, top5: arr.slice(0, 5) }
  }, [reports])

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="border rounded p-3">
        <div className="font-medium mb-2">Total Kategori</div>
        <div className="text-3xl font-semibold">{categories.length}</div>
      </div>
      <div className="border rounded p-3">
        <div className="font-medium mb-2">Total Provinsi</div>
        <div className="text-3xl font-semibold">{provinces.total}</div>
      </div>
      <div className="border rounded p-3 md:col-span-3">
        <div className="font-medium mb-2">Distribusi Kategori</div>
        <div className="space-y-1">
          {categories.map(([cat, count]) => (
            <div key={cat} className="flex items-center justify-between text-sm">
              <span className="capitalize">{cat}</span>
              <span>{count}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="border rounded p-3 md:col-span-3">
        <div className="font-medium mb-2">Top 5 Provinsi</div>
        <div className="space-y-1">
          {provinces.top5.map(([prov, count]) => (
            <div key={prov} className="flex items-center justify-between text-sm">
              <span>{prov}</span>
              <span>{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
