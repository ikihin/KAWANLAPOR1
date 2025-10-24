// Deno + Hono edge function implementing KV-backed API
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { cors } from 'hono/cors';
import {
  withKv,
  getAllReports,
  getReport as kvGetReport,
  putReport,
  addActivity,
  getRecentActivities,
  generateId,
  type Report,
} from './kv_store.tsx';

const app = new Hono();
app.use('*', logger());
app.use('*', cors());

app.get('/reports', (c) => withKv(async (kv) => {
  const reports = await getAllReports(kv);
  return c.json({ success: true, reports });
}));

app.get('/reports/:id', (c) => withKv(async (kv) => {
  const id = c.req.param('id');
  const report = await kvGetReport(kv, id);
  return c.json({ success: true, report });
}));

app.post('/reports', async (c) => withKv(async (kv) => {
  const body = await c.req.json();
  const required = ['title', 'description', 'category', 'desa', 'kecamatan', 'kabupaten', 'provinsi', 'walletAddress'];
  for (const k of required) {
    if (!body[k]) return c.json({ success: false, error: `Missing ${k}` }, 400);
  }
  const report: Report = {
    id: generateId('report'),
    title: body.title,
    description: body.description,
    category: body.category,
    desa: body.desa,
    kecamatan: body.kecamatan,
    kabupaten: body.kabupaten,
    provinsi: body.provinsi,
    latitude: body.latitude,
    longitude: body.longitude,
    imageData: body.imageData,
    walletAddress: body.walletAddress,
    verifications: [],
    verifiedCount: 0,
    isVerified: false,
    createdAt: new Date().toISOString(),
    comments: [],
  };
  await putReport(kv, report);
  await addActivity(kv, {
    id: generateId('activity'),
    type: 'report',
    reportId: report.id,
    reportTitle: report.title,
    actor: report.walletAddress,
    reportOwner: report.walletAddress,
    createdAt: new Date().toISOString(),
    message: `Laporan baru: ${report.title}`,
  });
  return c.json({ success: true, report });
}));

app.post('/verify', async (c) => withKv(async (kv) => {
  const { reportId, walletAddress } = await c.req.json();
  if (!reportId || !walletAddress) return c.json({ success: false, error: 'Missing parameters' }, 400);
  const r = await kvGetReport(kv, reportId);
  if (!r) return c.json({ success: false, error: 'Report not found' }, 404);
  if (r.walletAddress === walletAddress) return c.json({ success: false, error: 'Cannot verify own report' }, 400);
  if (r.isVerified) return c.json({ success: false, error: 'Already verified' }, 400);
  if (r.verifications.includes(walletAddress)) return c.json({ success: false, error: 'Already verified by this wallet' }, 400);
  r.verifications.push(walletAddress);
  r.verifiedCount = r.verifications.length;
  r.isVerified = r.verifiedCount >= 3;
  await putReport(kv, r);
  await addActivity(kv, {
    id: generateId('activity'),
    type: 'verify',
    reportId: r.id,
    reportTitle: r.title,
    actor: walletAddress,
    reportOwner: r.walletAddress,
    createdAt: new Date().toISOString(),
    message: `Verifikasi: ${r.verifiedCount}/3 untuk ${r.title}`,
  });
  return c.json({ success: true, report: r });
}));

app.post('/comments', async (c) => withKv(async (kv) => {
  const { reportId, walletAddress, text } = await c.req.json();
  if (!reportId || !walletAddress || !text) return c.json({ success: false, error: 'Missing parameters' }, 400);
  const r = await kvGetReport(kv, reportId);
  if (!r) return c.json({ success: false, error: 'Report not found' }, 404);
  r.comments.unshift({ id: generateId('comment'), walletAddress, text, createdAt: new Date().toISOString() });
  await putReport(kv, r);
  await addActivity(kv, {
    id: generateId('activity'),
    type: 'comment',
    reportId: r.id,
    reportTitle: r.title,
    actor: walletAddress,
    reportOwner: r.walletAddress,
    createdAt: new Date().toISOString(),
    message: `Komentar baru pada ${r.title}`,
  });
  return c.json({ success: true, report: r });
}));

app.get('/activities', (c) => withKv(async (kv) => {
  const activities = await getRecentActivities(kv, 20);
  return c.json({ success: true, activities });
}));

app.get('/leaderboard', (c) => withKv(async (kv) => {
  const reports = await getAllReports(kv);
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
  return c.json({ success: true, topReporters, topVerifiers });
}));

export default app;
