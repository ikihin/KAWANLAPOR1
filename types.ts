export interface CommentItem {
  id: string;
  walletAddress: string;
  text: string;
  createdAt: string; // ISO
}

export interface Report {
  id: string; // report:timestamp-random
  title: string;
  description: string;
  category: string;

  desa: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;

  latitude?: number;
  longitude?: number;
  imageData?: string; // base64

  walletAddress: string; // reporter

  verifications: string[]; // verifier wallets
  verifiedCount: number; // 0-3
  isVerified: boolean; // verifiedCount >= 3

  createdAt: string; // ISO

  comments: CommentItem[];
}

export type ActivityType = 'report' | 'verify' | 'comment';

export interface ActivityItem {
  id: string; // activity:timestamp-random
  type: ActivityType;
  reportId: string;
  reportTitle: string;
  actor: string; // wallet address
  reportOwner: string; // wallet address
  createdAt: string; // ISO
  message: string;
}

export interface LeaderboardData {
  topReporters: { wallet: string; count: number }[];
  topVerifiers: { wallet: string; count: number }[];
}

export interface CreateReportPayload {
  title: string;
  description: string;
  category: string;
  desa: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  latitude?: number;
  longitude?: number;
  imageData?: string;
  walletAddress: string;
}
