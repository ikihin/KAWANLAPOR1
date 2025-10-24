// KV Store operations for KawanLapor

const kv = await Deno.openKv()

export interface Comment {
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
  comments: Comment[]
}

export interface Activity {
  id: string
  type: 'report' | 'verification' | 'comment'
  reportId: string
  reportTitle: string
  walletAddress: string
  description: string
  createdAt: string
}

// Generate unique ID
function generateId(prefix: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  return `${prefix}:${timestamp}-${random}`
}

// Get all reports
export async function getAllReports(): Promise<Report[]> {
  const reports: Report[] = []
  const entries = kv.list({ prefix: ['reports'] })
  
  for await (const entry of entries) {
    reports.push(entry.value as Report)
  }
  
  // Sort by createdAt (newest first)
  return reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

// Get single report
export async function getReport(id: string): Promise<Report | null> {
  const result = await kv.get(['reports', id])
  return result.value as Report | null
}

// Create new report
export async function createReport(data: {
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
}): Promise<Report> {
  const id = generateId('report')
  const report: Report = {
    id,
    title: data.title,
    description: data.description,
    category: data.category,
    desa: data.desa,
    kecamatan: data.kecamatan,
    kabupaten: data.kabupaten,
    provinsi: data.provinsi,
    latitude: data.latitude,
    longitude: data.longitude,
    imageData: data.imageData,
    walletAddress: data.walletAddress,
    verifications: [],
    verifiedCount: 0,
    isVerified: false,
    createdAt: new Date().toISOString(),
    comments: []
  }
  
  await kv.set(['reports', id], report)
  
  // Create activity
  await createActivity({
    type: 'report',
    reportId: id,
    reportTitle: report.title,
    walletAddress: data.walletAddress,
    description: `Laporan baru: ${report.title}`
  })
  
  return report
}

// Verify report
export async function verifyReport(reportId: string, walletAddress: string): Promise<Report> {
  const report = await getReport(reportId)
  
  if (!report) {
    throw new Error('Report not found')
  }
  
  // Check if already verified by this wallet
  if (report.verifications.includes(walletAddress)) {
    throw new Error('You have already verified this report')
  }
  
  // Check if reporter is trying to verify own report
  if (report.walletAddress === walletAddress) {
    throw new Error('You cannot verify your own report')
  }
  
  // Check if already fully verified
  if (report.isVerified) {
    throw new Error('Report is already fully verified')
  }
  
  // Add verification
  report.verifications.push(walletAddress)
  report.verifiedCount += 1
  
  // Check if now fully verified
  if (report.verifiedCount >= 3) {
    report.isVerified = true
  }
  
  await kv.set(['reports', reportId], report)
  
  // Create activity
  await createActivity({
    type: 'verification',
    reportId: report.id,
    reportTitle: report.title,
    walletAddress,
    description: `Verifikasi laporan: ${report.title} (${report.verifiedCount}/3)`
  })
  
  return report
}

// Add comment
export async function addComment(reportId: string, walletAddress: string, text: string): Promise<Report> {
  const report = await getReport(reportId)
  
  if (!report) {
    throw new Error('Report not found')
  }
  
  const comment: Comment = {
    id: generateId('comment'),
    walletAddress,
    text,
    createdAt: new Date().toISOString()
  }
  
  report.comments.push(comment)
  await kv.set(['reports', reportId], report)
  
  // Create activity
  await createActivity({
    type: 'comment',
    reportId: report.id,
    reportTitle: report.title,
    walletAddress,
    description: `Komentar baru pada: ${report.title}`
  })
  
  return report
}

// Create activity
async function createActivity(data: {
  type: 'report' | 'verification' | 'comment'
  reportId: string
  reportTitle: string
  walletAddress: string
  description: string
}): Promise<void> {
  const id = generateId('activity')
  const activity: Activity = {
    id,
    type: data.type,
    reportId: data.reportId,
    reportTitle: data.reportTitle,
    walletAddress: data.walletAddress,
    description: data.description,
    createdAt: new Date().toISOString()
  }
  
  await kv.set(['activities', id], activity)
}

// Get activities
export async function getActivities(): Promise<Activity[]> {
  const activities: Activity[] = []
  const entries = kv.list({ prefix: ['activities'] })
  
  for await (const entry of entries) {
    activities.push(entry.value as Activity)
  }
  
  // Sort by createdAt (newest first) and limit to 20
  return activities
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 20)
}

// Get leaderboard
export async function getLeaderboard() {
  const reports = await getAllReports()
  
  // Count reports per wallet
  const reportCounts: Record<string, number> = {}
  reports.forEach(report => {
    reportCounts[report.walletAddress] = (reportCounts[report.walletAddress] || 0) + 1
  })
  
  // Count verifications per wallet
  const verificationCounts: Record<string, number> = {}
  reports.forEach(report => {
    report.verifications.forEach(wallet => {
      verificationCounts[wallet] = (verificationCounts[wallet] || 0) + 1
    })
  })
  
  // Convert to arrays and sort
  const topReporters = Object.entries(reportCounts)
    .map(([wallet, count]) => ({ wallet, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
  
  const topVerifiers = Object.entries(verificationCounts)
    .map(([wallet, count]) => ({ wallet, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
  
  return {
    topReporters,
    topVerifiers
  }
}
