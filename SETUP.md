# 🚀 KawanLapor - Setup Guide

Complete step-by-step guide to set up and deploy KawanLapor.

---

## 📋 Prerequisites

Before you begin, ensure you have:

1. **Node.js 18+** installed ([Download](https://nodejs.org/))
2. **npm** or **yarn** package manager
3. **Phantom Wallet** browser extension ([Install](https://phantom.app/))
4. **Supabase account** (free tier works) ([Sign up](https://supabase.com/))
5. **Git** for version control

---

## 🔧 Step 1: Project Setup

### Clone & Install

```bash
# Clone the repository
git clone <your-repo-url>
cd kawanlapor

# Install all dependencies
npm install

# This installs:
# - React 18 + TypeScript
# - Tailwind CSS + plugins
# - Solana Web3.js
# - Leaflet (maps)
# - Sonner (notifications)
# - and more...
```

---

## 🗄️ Step 2: Supabase Backend Setup

### 2.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in:
   - **Project Name**: `kawanlapor` (or any name)
   - **Database Password**: (save this!)
   - **Region**: Choose closest to your users
4. Wait for project to initialize (~2 minutes)

### 2.2 Get API Credentials

1. In your Supabase dashboard, go to **Settings → API**
2. Copy these values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Project ID**: The `xxxxx` part
   - **anon public key**: Long JWT token

### 2.3 Configure Application

Update `src/utils/supabase/info.tsx`:

```typescript
export const SUPABASE_PROJECT_ID = 'xxxxx'; // Your project ID
export const SUPABASE_ANON_KEY = 'eyJhbGc...'; // Your anon key
```

### 2.4 Deploy Edge Function

#### Option A: Using Supabase CLI (Recommended)

```bash
# Install Supabase CLI globally
npm install -g supabase

# Login to Supabase
supabase login

# Deploy the Edge Function
supabase functions deploy make-server-54870fc4 \
  --project-ref YOUR_PROJECT_ID

# Verify deployment
supabase functions list --project-ref YOUR_PROJECT_ID
```

#### Option B: Using Supabase Dashboard

1. Go to **Functions** in your Supabase dashboard
2. Click "Create a new function"
3. Name: `make-server-54870fc4`
4. Copy contents from `supabase/functions/server/index.tsx`
5. Click "Deploy"
6. Create another file `kv_store.tsx` with its contents

---

## 👻 Step 3: Phantom Wallet Setup

### 3.1 Install Phantom

1. Visit [phantom.app](https://phantom.app)
2. Click "Download" for your browser (Chrome/Firefox/Edge/Brave)
3. Install the extension

### 3.2 Create/Import Wallet

1. Open Phantom extension
2. Either:
   - **Create new wallet** (save your seed phrase!)
   - **Import existing wallet** (with seed phrase)

### 3.3 Switch to Devnet

1. Click settings (⚙️) in Phantom
2. Scroll to "Developer Settings"
3. Enable "Testnet Mode"
4. Select **"Devnet"** as network
5. Get free devnet SOL:
   ```bash
   # In your wallet, click "Get SOL" or use:
   solana airdrop 2 YOUR_WALLET_ADDRESS --url https://api.devnet.solana.com
   ```

---

## 💻 Step 4: Run Development Server

```bash
# Start Vite dev server
npm run dev

# Server starts at http://localhost:5173
```

### Test the Application

1. **Open browser**: Navigate to `http://localhost:5173`
2. **Connect wallet**: Click "Connect Phantom"
3. **Approve connection**: In Phantom popup
4. **Create test report**:
   - Click "Buat Laporan"
   - Fill in test data
   - Submit
5. **Verify it works**: Report should appear in list

---

## 🏗️ Step 5: Build for Production

```bash
# Build optimized production bundle
npm run build

# Output will be in /dist folder
# Test production build locally:
npm run preview
```

---

## 🌐 Step 6: Deploy to Production

### Option A: Vercel (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Follow prompts, answer:
# - Project name: kawanlapor
# - Framework: Vite
# - Build command: npm run build
# - Output directory: dist
```

### Option B: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir=dist

# Follow prompts to create/link site
```

### Option C: Manual (Any Static Host)

1. Run `npm run build`
2. Upload contents of `dist/` folder to:
   - GitHub Pages
   - AWS S3 + CloudFront
   - DigitalOcean App Platform
   - Any static file host

---

## 🔍 Step 7: Verify Deployment

### Check Frontend

1. Visit your deployed URL
2. Verify:
   - ✅ Page loads correctly
   - ✅ UI renders properly
   - ✅ No console errors

### Check Backend

```bash
# Test API endpoint
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-54870fc4/reports \
  -H "Authorization: Bearer YOUR_ANON_KEY"

# Should return: {"success": true, "reports": []}
```

### Test Full Flow

1. **Connect Phantom**: Wallet connects successfully
2. **Create Report**: Submit test report
3. **Verify Report**: Another wallet verifies it
4. **Add Comment**: Comment on report
5. **Check Features**:
   - ✅ Search works
   - ✅ Filters work
   - ✅ Map view works
   - ✅ Activities update
   - ✅ Leaderboard updates
   - ✅ Notifications work

---

## 🐛 Troubleshooting

### Phantom Not Detected

**Error**: "Phantom Wallet tidak terdeteksi"

**Solution**:
1. Ensure Phantom extension is installed
2. Refresh page after installation
3. Try different browser
4. Check browser console for errors

### API Errors (500/404)

**Error**: Network errors when creating reports

**Solution**:
1. Verify Edge Function is deployed:
   ```bash
   supabase functions list --project-ref YOUR_PROJECT_ID
   ```
2. Check function logs:
   ```bash
   supabase functions logs make-server-54870fc4 --project-ref YOUR_PROJECT_ID
   ```
3. Verify CORS is enabled in Edge Function
4. Check API credentials in `info.tsx`

### Build Errors

**Error**: TypeScript compilation errors

**Solution**:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript
npx tsc --noEmit
```

### Wallet Connection Issues

**Error**: Wallet connects but can't submit reports

**Solution**:
1. Ensure you're on **Devnet** network
2. Get devnet SOL (for transaction fees)
3. Check wallet has enough SOL
4. Try disconnecting and reconnecting

### Map Not Loading

**Error**: Map view shows blank or errors

**Solution**:
1. Ensure reports have coordinates
2. Check Leaflet CSS is loaded
3. Open browser DevTools → Network tab
4. Verify `leaflet.css` and map tiles load

---

## 📊 Database Management

### View Data (KV Store)

Since we're using Supabase KV Store, data is key-value based:

```typescript
// Keys structure:
['reports', reportId]        // Individual reports
['activities', activityId]   // Activities
```

### Backup Data

```bash
# Export all reports (run in browser console on your site)
fetch('API_URL/reports')
  .then(r => r.json())
  .then(data => {
    const blob = new Blob([JSON.stringify(data.reports, null, 2)], 
      { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'kawanlapor-backup.json'
    a.click()
  })
```

### Clear Test Data

If you need to reset during development:

1. Go to Supabase Dashboard → Database → Tables
2. Delete KV entries manually, or
3. Redeploy Edge Function (fresh KV store)

---

## 🔐 Security Checklist

Before going live:

- [ ] Update Supabase credentials (don't use defaults)
- [ ] Enable RLS (Row Level Security) if using Supabase DB
- [ ] Add rate limiting to Edge Functions
- [ ] Set up monitoring/alerts
- [ ] Configure CSP (Content Security Policy) headers
- [ ] Enable HTTPS only (auto on Vercel/Netlify)
- [ ] Review wallet permissions
- [ ] Test with real users (small group first)

---

## 📈 Monitoring & Analytics

### Edge Function Logs

```bash
# Real-time logs
supabase functions logs make-server-54870fc4 --project-ref YOUR_PROJECT_ID

# Filter errors only
supabase functions logs make-server-54870fc4 --level error
```

### Frontend Errors

Add error tracking (optional):

```bash
npm install @sentry/react

# Configure in main.tsx
import * as Sentry from "@sentry/react"

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production",
})
```

### Usage Analytics

Integrate Google Analytics or Plausible:

```html
<!-- Add to index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
```

---

## 🚀 Performance Optimization

### Already Implemented

✅ useMemo for filtered reports  
✅ Lazy loading (activities/leaderboard)  
✅ Conditional rendering  
✅ CSS transitions (not heavy JS)  
✅ Image optimization (base64 with size limit)

### Additional Optimizations

```bash
# Code splitting (add to vite.config.ts)
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'leaflet': ['leaflet', 'react-leaflet'],
        'solana': ['@solana/web3.js'],
      }
    }
  }
}

# Enable compression
npm install vite-plugin-compression
```

---

## 📚 Next Steps

After successful deployment:

1. **Invite beta testers**: Start with small community
2. **Gather feedback**: Create feedback form
3. **Monitor usage**: Check analytics daily
4. **Fix issues**: Respond to bug reports quickly
5. **Add features**: Based on user requests
6. **Scale infrastructure**: If usage grows
7. **Community building**: Engage with users

---

## 🎓 Learning Resources

- **React**: [react.dev](https://react.dev)
- **Solana**: [solana.com/docs](https://solana.com/docs)
- **Phantom**: [docs.phantom.app](https://docs.phantom.app)
- **Supabase**: [supabase.com/docs](https://supabase.com/docs)
- **Tailwind**: [tailwindcss.com](https://tailwindcss.com)

---

## 💬 Support

Need help? Check:

1. **Documentation**: README.md (comprehensive guide)
2. **Issues**: Search existing issues on GitHub
3. **Community**: Discord/Telegram (if available)
4. **Stack Overflow**: Tag with `solana`, `supabase`, `react`

---

**Happy deploying! 🎉**

_Built with ❤️ for civic tech initiatives_
