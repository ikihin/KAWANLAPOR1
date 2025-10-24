import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { cors } from 'hono/cors'

// In-memory KV store for local dev
const db = {
  reports: new Map<string, any>(),
  activities: [] as any[],
}

const app = new Hono()
app.use('*', logger())
app.use('*', cors())

const prefix = '/make-server-54870fc4'

app.get(`${prefix}/reports`, (c) => {
  const reports = Array.from(db.reports.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  return c.json({ success: true, reports })
})

app.get(`${prefix}/reports/:id`, (c) => {
  const id = c.req.param('id')
  const report = db.reports.get(id)
  if (!report) return c.json({ success: false, error: 'Not found' }, 404)
  return c.json({ success: true, report })
})

app.post(`${prefix}/reports`, async (c) => {
  const body = await c.req.json()
  const required = ['title', 'description', 'category', 'desa', 'kecamatan', 'kabupaten', 'provinsi', 'walletAddress']
  for (const k of required) {
    if (!body?.[k]) return c.json({ success: false, error: `Missing field: ${k}` }, 400)
  }
  const id = `report:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const report = {
    id,
    title: body.title,
    description: body.description,
    category: String(body.category).toLowerCase(),
    desa: body.desa,
    kecamatan: body.kecamatan,
    kabupaten: body.kabupaten,
    provinsi: body.provinsi,
    latitude: body.latitude ?? undefined,
    longitude: body.longitude ?? undefined,
    imageData: body.imageData ?? undefined,
    walletAddress: body.walletAddress,
    verifications: [],
    verifiedCount: 0,
    isVerified: false,
    createdAt: new Date().toISOString(),
    comments: [],
  }
  db.reports.set(id, report)
  db.activities.unshift({ id: `act:${Date.now()}`, type: 'report', walletAddress: body.walletAddress, description: `Laporan baru: ${report.title}`, timestamp: new Date().toISOString() })
  return c.json({ success: true, report })
})

app.post(`${prefix}/verify`, async (c) => {
  const body = await c.req.json()
  const { reportId, walletAddress } = body || {}
  if (!reportId || !walletAddress) return c.json({ success: false, error: 'Missing reportId or walletAddress' }, 400)
  const report = db.reports.get(reportId)
  if (!report) return c.json({ success: false, error: 'Report not found' }, 404)
  if (report.isVerified) return c.json({ success: false, error: 'Report already verified' }, 400)
  if (report.walletAddress === walletAddress) return c.json({ success: false, error: 'Reporter cannot verify own report' }, 400)
  if (report.verifications.includes(walletAddress)) return c.json({ success: false, error: 'Already verified by this wallet' }, 400)
  report.verifications.push(walletAddress)
  report.verifiedCount = report.verifications.length
  if (report.verifiedCount >= 3) report.isVerified = true
  db.reports.set(reportId, report)
  db.activities.unshift({ id: `act:${Date.now()}`, type: 'verify', walletAddress, description: `Verifikasi laporan: ${report.title}`, timestamp: new Date().toISOString() })
  return c.json({ success: true, report })
})

app.post(`${prefix}/comments`, async (c) => {
  const body = await c.req.json()
  const { reportId, walletAddress, text } = body || {}
  if (!reportId || !walletAddress || !text) return c.json({ success: false, error: 'Missing reportId, walletAddress or text' }, 400)
  const report = db.reports.get(reportId)
  if (!report) return c.json({ success: false, error: 'Report not found' }, 404)
  const comment = { id: `c:${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, walletAddress, text, createdAt: new Date().toISOString() }
  report.comments.unshift(comment)
  db.reports.set(reportId, report)
  db.activities.unshift({ id: `act:${Date.now()}`, type: 'comment', walletAddress, description: `Komentar baru pada: ${report.title}`, timestamp: new Date().toISOString() })
  return c.json({ success: true, report })
})

app.get(`${prefix}/activities`, (c) => {
  return c.json({ success: true, activities: db.activities.slice(0, 20) })
})

app.get(`${prefix}/leaderboard`, (c) => {
  const reporters = new Map<string, number>()
  const verifiers = new Map<string, number>()
  for (const r of db.reports.values()) {
    reporters.set(r.walletAddress, (reporters.get(r.walletAddress) ?? 0) + 1)
    for (const v of r.verifications) {
      verifiers.set(v, (verifiers.get(v) ?? 0) + 1)
    }
  }
  const toArr = (m: Map<string, number>) => Array.from(m.entries()).map(([wallet, count]) => ({ wallet, count })).sort((a, b) => b.count - a.count)
  return c.json({ success: true, leaderboard: { reporters: toArr(reporters).slice(0, 10), verifiers: toArr(verifiers).slice(0, 10) } })
})

const port = 8787
console.log(`API listening on http://localhost:${port}${prefix}`)
serve({ fetch: app.fetch, port })
