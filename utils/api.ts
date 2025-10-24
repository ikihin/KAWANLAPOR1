import { ActivityItem, CreateReportPayload, LeaderboardData, Report } from '../types';
import { generateId } from './format';

const USE_MOCK = true;

const STORAGE_KEYS = {
  reports: 'kl_reports',
  activities: 'kl_activities',
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function seedIfEmpty() {
  const reports = read<Report[]>(STORAGE_KEYS.reports, []);
  if (reports.length === 0) {
    const now = new Date().toISOString();
    const demo: Report[] = [
      {
        id: generateId('report'),
        title: 'Jalan Rusak di Desa Sukamaju',
        description: 'Kerusakan parah pada jalan utama, membahayakan pengguna.',
        category: 'infrastruktur',
        desa: 'Sukamaju',
        kecamatan: 'Cianjur',
        kabupaten: 'Bandung',
        provinsi: 'Jawa Barat',
        latitude: -6.917464,
        longitude: 107.619123,
        imageData: undefined,
        walletAddress: '5xYzDemoWalletAddr111',
        verifications: [],
        verifiedCount: 0,
        isVerified: false,
        createdAt: now,
        comments: [],
      },
      {
        id: generateId('report'),
        title: 'Sampah Menumpuk di Sungai',
        description: 'Perlu pembersihan segera, mengganggu aliran air.',
        category: 'lingkungan',
        desa: 'Melati',
        kecamatan: 'Bogor Utara',
        kabupaten: 'Bogor',
        provinsi: 'Jawa Barat',
        latitude: -6.6,
        longitude: 106.8,
        imageData: undefined,
        walletAddress: '8AbcAnotherWallet222',
        verifications: ['5xYzDemoWalletAddr111'],
        verifiedCount: 1,
        isVerified: false,
        createdAt: now,
        comments: [],
      },
    ];
    write(STORAGE_KEYS.reports, demo);
    write<ActivityItem[]>(STORAGE_KEYS.activities, []);
  }
}

seedIfEmpty();

async function mockDelay(ms = 300) {
  await new Promise((res) => setTimeout(res, ms));
}

export async function getReports(): Promise<Report[]> {
  if (USE_MOCK) {
    await mockDelay();
    return read<Report[]>(STORAGE_KEYS.reports, []);
  }
  const res = await fetch('/make-server-54870fc4/reports');
  const data = await res.json();
  return data.reports;
}

export async function getReport(id: string): Promise<Report | null> {
  if (USE_MOCK) {
    await mockDelay();
    const reports = read<Report[]>(STORAGE_KEYS.reports, []);
    return reports.find((r) => r.id === id) || null;
  }
  const res = await fetch(`/make-server-54870fc4/reports/${id}`);
  const data = await res.json();
  return data.report;
}

export async function createReport(payload: CreateReportPayload): Promise<Report> {
  if (USE_MOCK) {
    await mockDelay();
    const reports = read<Report[]>(STORAGE_KEYS.reports, []);
    const id = generateId('report');
    const report: Report = {
      id,
      title: payload.title,
      description: payload.description,
      category: payload.category,
      desa: payload.desa,
      kecamatan: payload.kecamatan,
      kabupaten: payload.kabupaten,
      provinsi: payload.provinsi,
      latitude: payload.latitude,
      longitude: payload.longitude,
      imageData: payload.imageData,
      walletAddress: payload.walletAddress,
      verifications: [],
      verifiedCount: 0,
      isVerified: false,
      createdAt: new Date().toISOString(),
      comments: [],
    };
    const updated = [report, ...reports];
    write(STORAGE_KEYS.reports, updated);

    const activities = read<ActivityItem[]>(STORAGE_KEYS.activities, []);
    const activity: ActivityItem = {
      id: generateId('activity'),
      type: 'report',
      reportId: report.id,
      reportTitle: report.title,
      actor: report.walletAddress,
      reportOwner: report.walletAddress,
      createdAt: new Date().toISOString(),
      message: `Laporan baru: ${report.title}`,
    };
    write(STORAGE_KEYS.activities, [activity, ...activities]);
    return report;
  }
  const res = await fetch('/make-server-54870fc4/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  return data.report;
}

export async function verifyReport(reportId: string, walletAddress: string): Promise<Report> {
  if (USE_MOCK) {
    await mockDelay();
    const reports = read<Report[]>(STORAGE_KEYS.reports, []);
    const idx = reports.findIndex((r) => r.id === reportId);
    if (idx === -1) throw new Error('Report not found');
    const r = reports[idx];

    if (r.walletAddress === walletAddress) throw new Error('Tidak bisa verifikasi laporan sendiri');
    if (r.isVerified) throw new Error('Laporan sudah terverifikasi');
    if (r.verifications.includes(walletAddress)) throw new Error('Sudah memverifikasi laporan ini');

    const verifications = [...r.verifications, walletAddress];
    const verifiedCount = verifications.length;
    const isVerified = verifiedCount >= 3;
    const updated: Report = { ...r, verifications, verifiedCount, isVerified };
    const newReports = [...reports];
    newReports[idx] = updated;
    write(STORAGE_KEYS.reports, newReports);

    const activities = read<ActivityItem[]>(STORAGE_KEYS.activities, []);
    const activity: ActivityItem = {
      id: generateId('activity'),
      type: 'verify',
      reportId: updated.id,
      reportTitle: updated.title,
      actor: walletAddress,
      reportOwner: updated.walletAddress,
      createdAt: new Date().toISOString(),
      message: `Verifikasi: ${updated.verifiedCount}/3 untuk ${updated.title}`,
    };
    write(STORAGE_KEYS.activities, [activity, ...activities]);
    return updated;
  }
  const res = await fetch('/make-server-54870fc4/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reportId, walletAddress }),
  });
  const data = await res.json();
  return data.report;
}

export async function addComment(reportId: string, walletAddress: string, text: string): Promise<Report> {
  if (USE_MOCK) {
    await mockDelay();
    const reports = read<Report[]>(STORAGE_KEYS.reports, []);
    const idx = reports.findIndex((r) => r.id === reportId);
    if (idx === -1) throw new Error('Report not found');
    const r = reports[idx];
    const comment = {
      id: generateId('comment'),
      walletAddress,
      text,
      createdAt: new Date().toISOString(),
    };
    const updated: Report = { ...r, comments: [comment, ...r.comments] };
    const newReports = [...reports];
    newReports[idx] = updated;
    write(STORAGE_KEYS.reports, newReports);

    const activities = read<ActivityItem[]>(STORAGE_KEYS.activities, []);
    const activity: ActivityItem = {
      id: generateId('activity'),
      type: 'comment',
      reportId: updated.id,
      reportTitle: updated.title,
      actor: walletAddress,
      reportOwner: updated.walletAddress,
      createdAt: new Date().toISOString(),
      message: `Komentar baru pada ${updated.title}`,
    };
    write(STORAGE_KEYS.activities, [activity, ...activities]);

    return updated;
  }
  const res = await fetch('/make-server-54870fc4/comments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reportId, walletAddress, text }),
  });
  const data = await res.json();
  return data.report;
}

export async function getActivities(): Promise<ActivityItem[]> {
  if (USE_MOCK) {
    await mockDelay();
    const acts = read<ActivityItem[]>(STORAGE_KEYS.activities, []);
    return acts.slice(0, 20);
  }
  const res = await fetch('/make-server-54870fc4/activities');
  const data = await res.json();
  return data.activities;
}

export async function getLeaderboard(): Promise<LeaderboardData> {
  if (USE_MOCK) {
    await mockDelay();
    const reports = read<Report[]>(STORAGE_KEYS.reports, []);
    const verifiers = new Map<string, number>();
    const reporters = new Map<string, number>();
    for (const r of reports) {
      reporters.set(r.walletAddress, (reporters.get(r.walletAddress) || 0) + 1);
      for (const v of r.verifications) {
        verifiers.set(v, (verifiers.get(v) || 0) + 1);
      }
    }
    const topReporters = Array.from(reporters.entries())
      .map(([wallet, count]) => ({ wallet, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    const topVerifiers = Array.from(verifiers.entries())
      .map(([wallet, count]) => ({ wallet, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    return { topReporters, topVerifiers };
  }
  const res = await fetch('/make-server-54870fc4/leaderboard');
  return res.json();
}
