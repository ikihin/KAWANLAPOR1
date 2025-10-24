import { Hono } from 'https://deno.land/x/hono@v3.11.7/mod.ts'
import { cors } from 'https://deno.land/x/hono@v3.11.7/middleware.ts'
import { 
  getAllReports, 
  getReport, 
  createReport, 
  verifyReport, 
  addComment,
  getActivities,
  getLeaderboard
} from './kv_store.tsx'

const app = new Hono()

// Enable CORS for all routes
app.use('/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// Logging middleware
app.use('/*', async (c, next) => {
  console.log(`${c.req.method} ${c.req.url}`)
  await next()
})

// Health check
app.get('/', (c) => {
  return c.json({ 
    message: 'KawanLapor API Server',
    version: '1.0.0',
    status: 'running'
  })
})

// Get all reports
app.get('/reports', async (c) => {
  try {
    const reports = await getAllReports()
    return c.json({ success: true, reports })
  } catch (error) {
    console.error('Error fetching reports:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get single report
app.get('/reports/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const report = await getReport(id)
    
    if (!report) {
      return c.json({ success: false, error: 'Report not found' }, 404)
    }
    
    return c.json({ success: true, report })
  } catch (error) {
    console.error('Error fetching report:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Create new report
app.post('/reports', async (c) => {
  try {
    const body = await c.req.json()
    
    // Validate required fields
    const required = ['title', 'description', 'category', 'desa', 'kecamatan', 'kabupaten', 'provinsi', 'walletAddress']
    for (const field of required) {
      if (!body[field]) {
        return c.json({ success: false, error: `Missing required field: ${field}` }, 400)
      }
    }
    
    const report = await createReport(body)
    return c.json({ success: true, report }, 201)
  } catch (error) {
    console.error('Error creating report:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Verify report
app.post('/verify', async (c) => {
  try {
    const { reportId, walletAddress } = await c.req.json()
    
    if (!reportId || !walletAddress) {
      return c.json({ success: false, error: 'Missing reportId or walletAddress' }, 400)
    }
    
    const report = await verifyReport(reportId, walletAddress)
    return c.json({ success: true, report })
  } catch (error) {
    console.error('Error verifying report:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Add comment
app.post('/comments', async (c) => {
  try {
    const { reportId, walletAddress, text } = await c.req.json()
    
    if (!reportId || !walletAddress || !text) {
      return c.json({ success: false, error: 'Missing required fields' }, 400)
    }
    
    const report = await addComment(reportId, walletAddress, text)
    return c.json({ success: true, report })
  } catch (error) {
    console.error('Error adding comment:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get activities
app.get('/activities', async (c) => {
  try {
    const activities = await getActivities()
    return c.json({ success: true, activities })
  } catch (error) {
    console.error('Error fetching activities:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get leaderboard
app.get('/leaderboard', async (c) => {
  try {
    const leaderboard = await getLeaderboard()
    return c.json({ success: true, leaderboard })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

Deno.serve(app.fetch)
