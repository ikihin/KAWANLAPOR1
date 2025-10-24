# 🏛️ KawanLapor

**Platform Pelaporan Warga Berbasis Blockchain dengan Verifikasi Komunitas**

KawanLapor adalah civic tech platform yang memungkinkan warga melaporkan masalah publik secara anonim menggunakan Phantom Wallet, dengan sistem verifikasi terdesentralisasi dari komunitas.

![KawanLapor](https://img.shields.io/badge/Built%20with-React-61DAFB?style=for-the-badge&logo=react)
![Solana](https://img.shields.io/badge/Powered%20by-Solana-14F195?style=for-the-badge&logo=solana)
![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E?style=for-the-badge&logo=supabase)

---

## ✨ Fitur Utama

### 🔐 **Anonymous Reporting**
- Lapor masalah publik hanya dengan Phantom Wallet
- Tidak perlu data pribadi (email/telepon)
- Privasi terjaga dengan wallet address sebagai identitas

### ✅ **Decentralized Verification**
- Setiap laporan perlu 3 verifikasi dari komunitas
- Sistem anti-spam: tidak bisa verify laporan sendiri
- Status "Verified" otomatis setelah 3 verifikasi

### 🗺️ **Location-Based**
- Struktur lokasi Indonesia lengkap (Desa → Provinsi)
- Filter berdasarkan lokasi
- Map view dengan Leaflet.js
- Support koordinat GPS (opsional)

### 🎮 **Gamification**
- Leaderboard: Top Reporters & Top Verifiers
- Badge untuk top 3 kontributor
- Activity timeline real-time

### 💬 **Interactive Features**
- Komentar pada setiap laporan
- Notifikasi untuk laporan Anda
- Share & export laporan (JSON)

### 📊 **Analytics Dashboard**
- Statistik kategori laporan
- Top 5 provinsi
- Visual charts & insights

---

## 🚀 Tech Stack

### Frontend
```
React 18 + TypeScript
├─ Styling: Tailwind CSS v3
├─ UI Components: Shadcn/ui
├─ Icons: Lucide React
├─ Notifications: Sonner
├─ Maps: Leaflet.js + React Leaflet
└─ Wallet: Phantom SDK (@solana/web3.js)
```

### Backend
```
Supabase Edge Functions
├─ Runtime: Deno
├─ Framework: Hono
├─ Database: KV Store (key-value)
├─ CORS: Enabled
└─ API: RESTful endpoints
```

### Blockchain
```
Solana Devnet
└─ Wallet: Phantom (Browser Extension)
```

---

## 📁 Project Structure

```
kawanlapor/
├── src/
│   ├── components/
│   │   ├── Background.tsx              # Animated background
│   │   ├── PhantomWallet.tsx           # Wallet connection
│   │   ├── SubmitReportModal.tsx       # Create report form
│   │   ├── ReportCard.tsx              # Report display card
│   │   ├── ReportDetailModal.tsx       # Report detail view
│   │   ├── SearchBar.tsx               # Search functionality
│   │   ├── CategoryFilter.tsx          # Category filters
│   │   ├── FilterBar.tsx               # Location filters
│   │   ├── MapView.tsx                 # Leaflet map
│   │   ├── ActivityTimeline.tsx        # Activity feed
│   │   ├── Leaderboard.tsx             # Top contributors
│   │   ├── AnalyticsDashboard.tsx      # Data insights
│   │   └── NotificationBell.tsx        # Notification system
│   ├── lib/
│   │   └── utils.ts                    # Helper functions
│   ├── styles/
│   │   └── globals.css                 # Global styles
│   ├── types/
│   │   └── index.ts                    # TypeScript types
│   ├── utils/supabase/
│   │   └── info.tsx                    # Supabase config
│   ├── App.tsx                         # Main component
│   └── main.tsx                        # React entry point
├── supabase/functions/server/
│   ├── index.tsx                       # API endpoints
│   ├── kv_store.tsx                    # Database operations
│   └── deno.json                       # Deno config
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── deploy.sh                           # Deployment script
└── README.md
```

---

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ & npm
- Phantom Wallet browser extension
- Supabase account (free tier works)

### 1. Clone & Install Dependencies

```bash
# Clone repository
git clone <your-repo-url>
cd kawanlapor

# Install dependencies
npm install
```

### 2. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Get your **Project ID** and **Anon Key** from Settings → API
3. Update `src/utils/supabase/info.tsx`:

```typescript
export const SUPABASE_PROJECT_ID = 'your-project-id';
export const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

### 3. Deploy Edge Function

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Deploy function
supabase functions deploy make-server-54870fc4 --project-ref YOUR_PROJECT_ID
```

Or use the deployment script:

```bash
chmod +x deploy.sh
./deploy.sh
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Install Phantom Wallet

If not installed:
1. Visit [phantom.app](https://phantom.app)
2. Install browser extension
3. Create/import wallet
4. Switch to **Devnet** in settings

---

## 📖 Usage Guide

### First Visit (No Wallet Required)
- Browse all public reports
- Use filters & search
- View map visualization
- Check analytics & leaderboard

### Connect Wallet
1. Click "Connect Phantom" button
2. Approve connection in Phantom popup
3. Wallet address saved (anonymously)

### Create Report
1. Connect wallet first
2. Click "Buat Laporan"
3. Fill required fields:
   - Title & Description
   - Category (Infrastruktur, Lingkungan, etc.)
   - Location (Desa, Kecamatan, Kabupaten, Provinsi)
   - Optional: GPS coordinates & image
4. Click "Kirim Laporan"

### Verify Report
1. Open any report (not yours)
2. Click "Verifikasi Laporan Ini"
3. Report status updates (X/3)
4. After 3 verifications → Status: "Verified" ✅

### Comment on Report
1. Open report detail
2. Scroll to Comments section
3. Type comment & click "Kirim Komentar"

---

## 🎯 API Endpoints

Base URL: `https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-54870fc4`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/reports` | Get all reports | No |
| GET | `/reports/:id` | Get single report | No |
| POST | `/reports` | Create new report | Yes (wallet) |
| POST | `/verify` | Verify a report | Yes (wallet) |
| POST | `/comments` | Add comment | Yes (wallet) |
| GET | `/activities` | Get recent activities | No |
| GET | `/leaderboard` | Get top contributors | No |

### Example Request

```javascript
// Create report
fetch('API_BASE_URL/reports', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_ANON_KEY'
  },
  body: JSON.stringify({
    title: 'Jalan Rusak',
    description: 'Jalan berlubang besar',
    category: 'infrastruktur',
    desa: 'Sukamaju',
    kecamatan: 'Cianjur',
    kabupaten: 'Bandung',
    provinsi: 'Jawa Barat',
    walletAddress: 'YOUR_WALLET_ADDRESS'
  })
})
```

---

## 📊 Data Models

### Report
```typescript
{
  id: string                 // "report:1234567890-abc123"
  title: string
  description: string
  category: string           // infrastruktur, lingkungan, etc.
  desa: string
  kecamatan: string
  kabupaten: string
  provinsi: string
  latitude?: number
  longitude?: number
  imageData?: string         // base64
  walletAddress: string
  verifications: string[]    // array of wallet addresses
  verifiedCount: number      // 0-3
  isVerified: boolean        // true if count >= 3
  createdAt: string          // ISO 8601
  comments: Comment[]
}
```

### Comment
```typescript
{
  id: string
  walletAddress: string
  text: string
  createdAt: string
}
```

---

## 🎨 Categories

- 🏗️ **Infrastruktur** - Jalan, jembatan, bangunan publik
- 🌳 **Lingkungan** - Sampah, polusi, kerusakan alam
- 🛡️ **Keamanan** - Kriminalitas, lampu jalan mati
- ❤️ **Kesehatan** - Fasilitas kesehatan, sanitasi
- 🎓 **Pendidikan** - Sekolah, fasilitas belajar
- 💡 **Utilitas** - Listrik, air, internet
- ⚠️ **Lainnya** - Kategori lain

---

## 🚢 Deployment

### Frontend (Vercel/Netlify)

```bash
# Build production
npm run build

# Deploy to Vercel
vercel --prod

# Or Netlify
netlify deploy --prod --dir=dist
```

### Backend (Supabase)

Already deployed via Edge Functions. No additional hosting needed.

---

## 🔒 Privacy & Security

- ✅ **No personal data collected** - Only wallet addresses
- ✅ **Anonymous reporting** - Wallet as identity
- ✅ **Decentralized verification** - Community-driven
- ✅ **Transparent** - All data publicly visible
- ✅ **Immutable** - Reports can't be deleted (only verified)

---

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📝 License

MIT License - feel free to use this project for your civic tech initiatives!

---

## 🙏 Acknowledgments

- **Solana** - Blockchain infrastructure
- **Phantom** - Wallet integration
- **Supabase** - Backend & database
- **Shadcn/ui** - Beautiful UI components
- **Leaflet** - Interactive maps

---

## 📧 Contact & Support

- 🐛 **Report bugs**: Open an issue on GitHub
- 💡 **Feature requests**: Open a discussion
- 📖 **Documentation**: Check this README

---

## 🗺️ Roadmap

- [ ] Mobile app (React Native)
- [ ] Push notifications
- [ ] NFT badges for top contributors
- [ ] On-chain storage (Arweave/IPFS)
- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] Email notifications (optional)
- [ ] Admin dashboard

---

**Built with ❤️ for Indonesian communities**

_Empowering citizens to report & verify public issues transparently._
