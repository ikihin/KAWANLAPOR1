import { BarChart3, PieChart, MapPin, Grid3x3 } from 'lucide-react'
import { Report } from '@/types'
import { getCategoryLabel } from './CategoryFilter'

interface AnalyticsDashboardProps {
  reports: Report[]
}

export function AnalyticsDashboard({ reports }: AnalyticsDashboardProps) {
  // Count by category
  const categoryStats = reports.reduce((acc, report) => {
    acc[report.category] = (acc[report.category] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const categoryData = Object.entries(categoryStats)
    .map(([category, count]) => ({
      category: getCategoryLabel(category),
      count
    }))
    .sort((a, b) => b.count - a.count)

  // Count by provinsi
  const provinsiStats = reports.reduce((acc, report) => {
    acc[report.provinsi] = (acc[report.provinsi] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const provinsiData = Object.entries(provinsiStats)
    .map(([provinsi, count]) => ({ provinsi, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const totalCategories = Object.keys(categoryStats).length
  const totalProvinsi = Object.keys(provinsiStats).length

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Grid3x3 className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900">Total Kategori</h3>
          </div>
          <p className="text-4xl font-bold text-blue-600">{totalCategories}</p>
          <p className="text-sm text-gray-600 mt-1">Kategori unik yang dilaporkan</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-600 rounded-lg">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900">Total Provinsi</h3>
          </div>
          <p className="text-4xl font-bold text-green-600">{totalProvinsi}</p>
          <p className="text-sm text-gray-600 mt-1">Provinsi yang terlibat</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <PieChart className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Distribusi per Kategori</h3>
        </div>
        <div className="space-y-3">
          {categoryData.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Belum ada data</p>
          ) : (
            categoryData.map((item, index) => {
              const percentage = (item.count / reports.length) * 100
              return (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-700">{item.category}</span>
                    <span className="text-gray-500">{item.count} laporan ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-6 h-6 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Top 5 Provinsi</h3>
        </div>
        <div className="space-y-3">
          {provinsiData.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Belum ada data</p>
          ) : (
            provinsiData.map((item, index) => {
              const maxCount = provinsiData[0].count
              const percentage = (item.count / maxCount) * 100
              
              return (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-gray-400">#{index + 1}</span>
                      <span className="font-medium text-gray-700">{item.provinsi}</span>
                    </div>
                    <span className="text-gray-500 font-semibold">{item.count} laporan</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
