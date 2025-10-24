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

export interface LeaderboardEntry {
  wallet: string
  count: number
}

export interface Leaderboard {
  topReporters: LeaderboardEntry[]
  topVerifiers: LeaderboardEntry[]
}
