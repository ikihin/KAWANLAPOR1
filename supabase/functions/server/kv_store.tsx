// Deno KV helpers for reports, activities, and leaderboard aggregation
// NOTE: This file is for Supabase Edge Functions (Deno) runtime, not used by Vite build.
import { Hono } from 'hono';

export type Report = {
  id: string;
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
  verifications: string[];
  verifiedCount: number;
  isVerified: boolean;
  createdAt: string;
  comments: { id: string; walletAddress: string; text: string; createdAt: string }[];
};

export type ActivityItem = {
  id: string;
  type: 'report' | 'verify' | 'comment';
  reportId: string;
  reportTitle: string;
  actor: string;
  reportOwner: string;
  createdAt: string;
  message: string;
};

export function generateId(prefix: string) {
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}:${ts}-${rand}`;
}

export async function withKv<T>(fn: (kv: Deno.Kv) => Promise<T>) {
  const kv = await Deno.openKv();
  try {
    return await fn(kv);
  } finally {
    kv.close();
  }
}

export async function getAllReports(kv: Deno.Kv): Promise<Report[]> {
  const iter = kv.list<Report>({ prefix: ['report'] }, { reverse: true });
  const results: Report[] = [];
  for await (const entry of iter) {
    results.push(entry.value);
  }
  return results;
}

export async function putReport(kv: Deno.Kv, report: Report) {
  await kv.set(['report', report.id], report);
}

export async function getReport(kv: Deno.Kv, id: string): Promise<Report | null> {
  const res = await kv.get<Report>(['report', id]);
  return res.value ?? null;
}

export async function addActivity(kv: Deno.Kv, activity: ActivityItem) {
  await kv.set(['activity', activity.id], activity);
}

export async function getRecentActivities(kv: Deno.Kv, limit = 20): Promise<ActivityItem[]> {
  const iter = kv.list<ActivityItem>({ prefix: ['activity'] }, { reverse: true });
  const items: ActivityItem[] = [];
  for await (const entry of iter) {
    items.push(entry.value);
    if (items.length >= limit) break;
  }
  return items;
}
