import React from 'react';
import Background from './components/Background';
import PhantomWallet from './components/PhantomWallet';
import SearchBar from './components/SearchBar';
import CategoryFilter from './components/CategoryFilter';
import FilterBar from './components/FilterBar';
import ReportCard from './components/ReportCard';
import SubmitReportModal from './components/SubmitReportModal';
import ReportDetailModal from './components/ReportDetailModal';
import ActivityTimeline from './components/ActivityTimeline';
import Leaderboard from './components/Leaderboard';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import NotificationBell from './components/NotificationBell';
import { Report } from './types';
import { getReports, getActivities, getLeaderboard } from './utils/api';
import { Toaster } from 'sonner';

export default function App() {
  // Data
  const [reports, setReports] = React.useState<Report[]>([]);
  const [activities, setActivities] = React.useState([]);
  const [leaderboard, setLeaderboard] = React.useState(null);

  // UI State
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [selectedReport, setSelectedReport] = React.useState<Report | null>(null);

  // User State
  const [walletAddress, setWalletAddress] = React.useState<string | undefined>(undefined);

  // Filter State
  const [filterCategory, setFilterCategory] = React.useState('all');
  const [filterStatus, setFilterStatus] = React.useState<'all' | 'verified' | 'pending'>('all');
  const [filterProvinsi, setFilterProvinsi] = React.useState('all');
  const [filterKabupaten, setFilterKabupaten] = React.useState('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [viewMode, setViewMode] = React.useState<'list' | 'map'>('list');
  const [activeTab, setActiveTab] = React.useState<'reports' | 'activity' | 'leaderboard' | 'analytics'>('reports');

  // Initial load
  React.useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        const [rs] = await Promise.all([getReports()]);
        setReports(rs);
        // Lazy load
        setTimeout(async () => {
          const [acts, lb] = await Promise.all([getActivities(), getLeaderboard()]);
          setActivities(acts as any);
          setLeaderboard(lb as any);
        }, 800);
      } catch (e: any) {
        setError(e?.message || 'Gagal memuat data');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const filteredReports = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (filterCategory !== 'all' && r.category !== filterCategory) return false;
      if (filterStatus === 'verified' && !r.isVerified) return false;
      if (filterStatus === 'pending' && r.isVerified) return false;
      if (filterProvinsi !== 'all' && r.provinsi !== filterProvinsi) return false;
      if (filterKabupaten !== 'all' && r.kabupaten !== filterKabupaten) return false;
      if (q) {
        const text = `${r.title} ${r.description} ${r.desa} ${r.kecamatan} ${r.kabupaten} ${r.provinsi}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [reports, filterCategory, filterStatus, filterProvinsi, filterKabupaten, searchQuery]);

  const stats = React.useMemo(() => {
    const total = reports.length;
    const verified = reports.filter((r) => r.isVerified).length;
    const pending = total - verified;
    const contributors = new Set<string>();
    reports.forEach((r) => {
      contributors.add(r.walletAddress);
      r.verifications.forEach((v) => contributors.add(v));
      r.comments.forEach((c) => contributors.add(c.walletAddress));
    });
    return { total, verified, pending, contributors: contributors.size };
  }, [reports]);

  const refreshReports = async () => {
    const rs = await getReports();
    setReports(rs);
  };

  return (
    <div className="min-h-screen">
      <Background />
      <Toaster position="top-right" richColors />

      <header className="container py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-xl font-bold text-primary">KawanLapor</div>
          <nav className="ml-6 hidden sm:flex items-center gap-3 text-sm">
            <button className={`btn ${activeTab === 'reports' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('reports')}>Laporan</button>
            <button className={`btn ${activeTab === 'activity' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('activity')}>Aktivitas</button>
            <button className={`btn ${activeTab === 'leaderboard' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('leaderboard')}>Leaderboard</button>
            <button className={`btn ${activeTab === 'analytics' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('analytics')}>Analytics</button>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <NotificationBell walletAddress={walletAddress} activities={activities as any} />
          <PhantomWallet
            walletAddress={walletAddress}
            onConnect={setWalletAddress}
            onDisconnect={() => setWalletAddress(undefined)}
          />
        </div>
      </header>

      <main className="container pb-16">
        {/* Stats */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="card p-4">
            <div className="text-xs text-gray-400">Total Laporan</div>
            <div className="text-2xl font-semibold">{stats.total}</div>
          </div>
          <div className="card p-4">
            <div className="text-xs text-gray-400">Verified</div>
            <div className="text-2xl font-semibold">{stats.verified}</div>
          </div>
          <div className="card p-4">
            <div className="text-xs text-gray-400">Pending</div>
            <div className="text-2xl font-semibold">{stats.pending}</div>
          </div>
          <div className="card p-4">
            <div className="text-xs text-gray-400">Kontributor</div>
            <div className="text-2xl font-semibold">{stats.contributors}</div>
          </div>
        </section>

        {/* Tabs */}
        {activeTab === 'reports' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setViewMode('list')}>List</button>
                <button className={`btn ${viewMode === 'map' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setViewMode('map')}>Map</button>
              </div>
              <button className="btn btn-primary" onClick={() => setIsModalOpen(true)} disabled={!walletAddress}>Buat Laporan</button>
            </div>

            <SearchBar value={searchQuery} onChange={setSearchQuery} />

            <div className="flex flex-wrap items-center gap-3">
              <CategoryFilter value={filterCategory} onChange={setFilterCategory} />
              <div className="flex items-center gap-2">
                <button className={`btn ${filterStatus === 'all' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('all')}>All</button>
                <button className={`btn ${filterStatus === 'verified' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('verified')}>Verified</button>
                <button className={`btn ${filterStatus === 'pending' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('pending')}>Pending</button>
              </div>
            </div>

            <FilterBar
              provinsi={filterProvinsi}
              kabupaten={filterKabupaten}
              onProvChange={setFilterProvinsi}
              onKabChange={setFilterKabupaten}
            />

            {isLoading ? (
              <div className="text-sm text-gray-400">Loading…</div>
            ) : viewMode === 'list' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredReports.map((r) => (
                  <ReportCard key={r.id} report={r} onOpen={setSelectedReport} />
                ))}
                {filteredReports.length === 0 && (
                  <div className="text-sm text-gray-400">Tidak ada laporan yang cocok.</div>
                )}
              </div>
            ) : (
              <div>
                {(() => {
                  const MapView = React.lazy(() => import('./components/MapView'));
                  return (
                    <React.Suspense fallback={<div className="text-sm text-gray-400">Memuat peta…</div>}>
                      <MapView reports={filteredReports} />
                    </React.Suspense>
                  );
                })()}
              </div>
            )}
          </section>
        )}

        {activeTab === 'activity' && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Aktivitas Terbaru</h2>
            <ActivityTimeline items={activities as any} />
          </section>
        )}

        {activeTab === 'leaderboard' && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Leaderboard</h2>
            <Leaderboard data={leaderboard as any} />
          </section>
        )}

        {activeTab === 'analytics' && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Analytics</h2>
            <AnalyticsDashboard reports={reports} />
          </section>
        )}
      </main>

      <footer className="container py-10 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} KawanLapor
      </footer>

      <SubmitReportModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        walletAddress={walletAddress}
        onCreated={refreshReports}
      />

      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        walletAddress={walletAddress}
        onUpdated={(updated) => {
          setSelectedReport(updated);
          refreshReports();
          // refresh activities lazily
          setTimeout(async () => {
            const acts = await getActivities();
            setActivities(acts as any);
          }, 300);
        }}
      />
    </div>
  );
}
