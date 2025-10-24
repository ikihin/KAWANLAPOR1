import { useState, useEffect, useMemo } from 'react'
import { Toaster, toast } from 'sonner'
import { 
  FileText, 
  Activity as ActivityIcon, 
  Trophy, 
  BarChart3,
  List,
  Map as MapIcon,
  Plus,
  CheckCircle2,
  Clock,
  Users,
  Loader2
} from 'lucide-react'

import { Report, Activity, Leaderboard as LeaderboardType } from './types'
import { API_BASE_URL, SUPABASE_ANON_KEY } from './utils/supabase/info'

import { Background } from './components/Background'
import { PhantomWallet } from './components/PhantomWallet'
import { SearchBar } from './components/SearchBar'
import { CategoryFilter } from './components/CategoryFilter'
import { FilterBar } from './components/FilterBar'
import { SubmitReportModal } from './components/SubmitReportModal'
import { ReportCard } from './components/ReportCard'
import { ReportDetailModal } from './components/ReportDetailModal'
import { MapView } from './components/MapView'
import { ActivityTimeline } from './components/ActivityTimeline'
import { Leaderboard } from './components/Leaderboard'
import { AnalyticsDashboard } from './components/AnalyticsDashboard'
import { NotificationBell } from './components/NotificationBell'

type Tab = 'reports' | 'activity' | 'leaderboard' | 'analytics'
type ViewMode = 'list' | 'map'
type StatusFilter = 'all' | 'verified' | 'pending'

function App() {
  // User state
  const [walletAddress, setWalletAddress] = useState<string | null>(null)

  // Data state
  const [reports, setReports] = useState<Report[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardType>({
    topReporters: [],
    topVerifiers: []
  })

  // UI state
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('reports')
  const [viewMode, setViewMode] = useState<ViewMode>('list')

  // Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('all')
  const [filterProvinsi, setFilterProvinsi] = useState('all')
  const [filterKabupaten, setFilterKabupaten] = useState('all')

  // Fetch data
  const fetchReports = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports`, {
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      })
      const data = await response.json()
      if (data.success) {
        setReports(data.reports)
      }
    } catch (error) {
      console.error('Error fetching reports:', error)
      toast.error('Gagal memuat laporan')
    }
  }

  const fetchActivities = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/activities`, {
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      })
      const data = await response.json()
      if (data.success) {
        setActivities(data.activities)
      }
    } catch (error) {
      console.error('Error fetching activities:', error)
    }
  }

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/leaderboard`, {
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      })
      const data = await response.json()
      if (data.success) {
        setLeaderboard(data.leaderboard)
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      await fetchReports()
      setIsLoading(false)
      
      // Lazy load activities and leaderboard after 1 second
      setTimeout(() => {
        fetchActivities()
        fetchLeaderboard()
      }, 1000)
    }
    loadData()
  }, [])

  // Handle report submission
  const handleSubmitReport = async (data: any) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(data)
      })

      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'Gagal membuat laporan')
      }

      // Refresh data
      await fetchReports()
      fetchActivities()
      fetchLeaderboard()
    } catch (error: any) {
      throw error
    }
  }

  // Handle verification
  const handleVerify = async (reportId: string) => {
    if (!walletAddress) {
      toast.error('Harap hubungkan wallet terlebih dahulu')
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ reportId, walletAddress })
      })

      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'Gagal memverifikasi laporan')
      }

      // Update local state
      setReports(prev => prev.map(r => r.id === reportId ? result.report : r))
      if (selectedReport?.id === reportId) {
        setSelectedReport(result.report)
      }

      // Refresh activities and leaderboard
      fetchActivities()
      fetchLeaderboard()
    } catch (error: any) {
      throw error
    }
  }

  // Handle comment
  const handleComment = async (reportId: string, text: string) => {
    if (!walletAddress) {
      toast.error('Harap hubungkan wallet terlebih dahulu')
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ reportId, walletAddress, text })
      })

      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'Gagal menambahkan komentar')
      }

      // Update local state
      setReports(prev => prev.map(r => r.id === reportId ? result.report : r))
      if (selectedReport?.id === reportId) {
        setSelectedReport(result.report)
      }

      // Refresh activities
      fetchActivities()
    } catch (error: any) {
      throw error
    }
  }

  // Filtered reports
  const filteredReports = useMemo(() => {
    return reports.filter(report => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesSearch = 
          report.title.toLowerCase().includes(query) ||
          report.description.toLowerCase().includes(query) ||
          report.desa.toLowerCase().includes(query) ||
          report.kecamatan.toLowerCase().includes(query) ||
          report.kabupaten.toLowerCase().includes(query) ||
          report.provinsi.toLowerCase().includes(query)
        
        if (!matchesSearch) return false
      }

      // Category filter
      if (filterCategory !== 'all' && report.category !== filterCategory) {
        return false
      }

      // Status filter
      if (filterStatus === 'verified' && !report.isVerified) {
        return false
      }
      if (filterStatus === 'pending' && report.isVerified) {
        return false
      }

      // Location filters
      if (filterProvinsi !== 'all' && report.provinsi !== filterProvinsi) {
        return false
      }
      if (filterKabupaten !== 'all' && report.kabupaten !== filterKabupaten) {
        return false
      }

      return true
    })
  }, [reports, searchQuery, filterCategory, filterStatus, filterProvinsi, filterKabupaten])

  // Available locations for filters
  const availableProvinsi = useMemo(() => {
    return Array.from(new Set(reports.map(r => r.provinsi))).sort()
  }, [reports])

  const availableKabupaten = useMemo(() => {
    if (filterProvinsi === 'all') return []
    return Array.from(new Set(
      reports
        .filter(r => r.provinsi === filterProvinsi)
        .map(r => r.kabupaten)
    )).sort()
  }, [reports, filterProvinsi])

  // Stats
  const stats = useMemo(() => {
    const totalReports = reports.length
    const verifiedReports = reports.filter(r => r.isVerified).length
    const pendingReports = totalReports - verifiedReports
    const uniqueContributors = new Set(reports.map(r => r.walletAddress)).size

    return { totalReports, verifiedReports, pendingReports, uniqueContributors }
  }, [reports])

  return (
    <div className="min-h-screen relative">
      <Background />
      <Toaster position="top-right" richColors />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">KawanLapor</h1>
              <p className="text-sm text-gray-600">Platform Pelaporan Warga Berbasis Blockchain</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {walletAddress && <NotificationBell walletAddress={walletAddress} reports={reports} />}
            <PhantomWallet
              walletAddress={walletAddress}
              onConnect={setWalletAddress}
              onDisconnect={() => setWalletAddress(null)}
            />
          </div>
        </header>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Total Laporan</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalReports}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Terverifikasi</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.verifiedReports}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Pending</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{stats.pendingReports}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Kontributor</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">{stats.uniqueContributors}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="border-b border-gray-200 px-6 flex items-center gap-1">
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-3 font-semibold transition-colors relative ${
                activeTab === 'reports' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Laporan
              </div>
              {activeTab === 'reports' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('activity')}
              className={`px-4 py-3 font-semibold transition-colors relative ${
                activeTab === 'activity' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <ActivityIcon className="w-5 h-5" />
                Aktivitas
              </div>
              {activeTab === 'activity' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`px-4 py-3 font-semibold transition-colors relative ${
                activeTab === 'leaderboard' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Leaderboard
              </div>
              {activeTab === 'leaderboard' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-3 font-semibold transition-colors relative ${
                activeTab === 'analytics' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Analytics
              </div>
              {activeTab === 'analytics' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>
          </div>

          <div className="p-6">
            {/* Reports Tab */}
            {activeTab === 'reports' && (
              <div className="space-y-6">
                {/* Action Bar */}
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'list'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('map')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'map'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <MapIcon className="w-5 h-5" />
                    </button>
                  </div>

                  <button
                    onClick={() => setIsModalOpen(true)}
                    disabled={!walletAddress}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    title={!walletAddress ? 'Hubungkan wallet untuk membuat laporan' : ''}
                  >
                    <Plus className="w-5 h-5" />
                    Buat Laporan
                  </button>
                </div>

                {/* Filters */}
                <div className="space-y-4">
                  <SearchBar value={searchQuery} onChange={setSearchQuery} />
                  <CategoryFilter selected={filterCategory} onSelect={setFilterCategory} />
                  
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setFilterStatus('all')}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                          filterStatus === 'all'
                            ? 'bg-gray-900 text-white'
                            : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        Semua
                      </button>
                      <button
                        onClick={() => setFilterStatus('verified')}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                          filterStatus === 'verified'
                            ? 'bg-green-600 text-white'
                            : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        Terverifikasi
                      </button>
                      <button
                        onClick={() => setFilterStatus('pending')}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                          filterStatus === 'pending'
                            ? 'bg-orange-600 text-white'
                            : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        Pending
                      </button>
                    </div>

                    <div className="h-6 w-px bg-gray-300" />

                    <FilterBar
                      provinsi={filterProvinsi}
                      kabupaten={filterKabupaten}
                      onProvinsiChange={(value) => {
                        setFilterProvinsi(value)
                        setFilterKabupaten('all')
                      }}
                      onKabupatenChange={setFilterKabupaten}
                      availableProvinsi={availableProvinsi}
                      availableKabupaten={availableKabupaten}
                    />
                  </div>
                </div>

                {/* Reports Content */}
                {isLoading ? (
                  <div className="text-center py-12">
                    <Loader2 className="w-12 h-12 mx-auto text-blue-600 animate-spin mb-4" />
                    <p className="text-gray-500">Memuat laporan...</p>
                  </div>
                ) : viewMode === 'list' ? (
                  filteredReports.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                      <p className="text-gray-500">Tidak ada laporan ditemukan</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredReports.map(report => (
                        <ReportCard
                          key={report.id}
                          report={report}
                          onClick={() => setSelectedReport(report)}
                        />
                      ))}
                    </div>
                  )
                ) : (
                  <MapView
                    reports={filteredReports}
                    onReportClick={setSelectedReport}
                  />
                )}
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
              <ActivityTimeline activities={activities} />
            )}

            {/* Leaderboard Tab */}
            {activeTab === 'leaderboard' && (
              <Leaderboard data={leaderboard} />
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <AnalyticsDashboard reports={reports} />
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-sm text-gray-500 pb-4">
          <p>KawanLapor © 2024 - Platform Pelaporan Warga Terdesentralisasi</p>
          <p className="mt-1">Powered by Solana Devnet & Supabase</p>
        </footer>
      </div>

      {/* Modals */}
      {walletAddress && (
        <SubmitReportModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          walletAddress={walletAddress}
          onSubmit={handleSubmitReport}
        />
      )}

      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        walletAddress={walletAddress}
        onVerify={handleVerify}
        onComment={handleComment}
      />
    </div>
  )
}

export default App
