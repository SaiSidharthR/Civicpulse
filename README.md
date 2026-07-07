# 🏙️ CivicPulse — Public Issue Live Reporter & Intelligent Auto-Escalation System

> **AI-powered civic issue reporting with automatic escalation to higher authorities. Full transparency for smart cities.**

[![Demo Ready](https://img.shields.io/badge/Demo-Ready-00D97E?style=for-the-badge)](/)
[![AI Powered](https://img.shields.io/badge/AI-Claude%20Vision-7B61FF?style=for-the-badge)](/)
[![React](https://img.shields.io/badge/React-18-00D4FF?style=for-the-badge)](/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-FF6B35?style=for-the-badge)](/)

---

## 🎯 What is CivicPulse?

CivicPulse is a production-grade smart city platform that empowers citizens to report civic issues (potholes, garbage, water leaks, streetlight failures) with **AI analysis**, and automatically **escalates** unresolved issues to higher authorities — creating an unstoppable accountability loop.

**No more ignored complaints. No more corrupt negligence. Pure transparency.**

---

## ⚡ Key Features

### 🤖 AI-Powered Intelligence
- **Image Classification** using Claude Vision API — auto-detects category, severity (1-10), priority
- **Fake Report Detection** — validates image authenticity, filters spam
- **Duplicate Detection** — detects nearby same-category issues, merges into single case
- **Before/After Verification** — AI compares resolution proof photos

### 🚨 Auto-Escalation Engine (Core Feature)
| Time Threshold | Action | Authority |
|---|---|---|
| 0h | Reported | Ward Officer |
| 24h | Auto-Escalate | Zone Officer |
| 72h | Auto-Escalate | City Commissioner |
| 7 days | CRITICAL NEGLECT | State Authority |

- Runs every hour via cron job
- Full escalation logs with timestamps
- Real-time Socket.IO notifications

### 🗺️ Live Issue Map
- Leaflet.js interactive map with dark theme
- Color-coded markers by status (Red=Pending, Yellow=In Progress, Green=Resolved, Orange=Escalated)
- Issue clusters for dense areas
- Filter by category and status

### 📊 Transparency Dashboard
- Department-wise performance metrics
- **Negligence Score** per department (0-10)
- Average resolution time analytics
- Monthly trend charts (Chart.js)
- Best vs Worst leaderboard

### 🏆 Gamification System
- Citizens earn **+10 pts** per valid report, **+20 pts** when resolved
- **Badges**: Civic Champion 🏆, Issue Hunter 🔍, Founding Member 🌟
- Public leaderboard of top contributors
- Progress bar toward next rank

### 📄 RTI Auto Generator
- One-click Right to Information application generation
- Auto-fills issue details, days pending, escalation history
- Downloadable as text file for official submission
- Triggered after 3+ days without resolution

### 🎙️ Voice-Based Complaint System
- Web Speech API integration
- Citizens speak → auto-transcribed → auto-fills description field
- Multi-language support (en-IN)

### 📈 Predictive Analytics
- Zone-wise risk scoring
- High-risk area identification
- Corruption / Negligence Radar
- Historical trend analysis

---

## 🏗️ Tech Stack

### Frontend
```
React 18 + Vite
Tailwind CSS (custom dark theme)
React Router v6
Leaflet.js (interactive map)
Chart.js + react-chartjs-2
Socket.IO client (real-time)
Anthropic SDK (AI in browser)
Web Speech API (voice input)
Google Fonts: Syne + DM Sans
```

### Backend
```
Node.js + Express
MongoDB + Mongoose
Socket.IO (real-time events)
node-cron (escalation scheduler)
JWT Authentication
bcryptjs (password hashing)
Cloudinary (image uploads)
express-rate-limit
```

### AI / ML
```
Anthropic Claude API (claude-opus-4)
- Image classification
- Severity detection
- Fake report detection
- Before/After comparison
```

---

## 📦 Project Structure

```
civic-pulse/
├── frontend/                    # React + Vite frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx      # Hero + features
│   │   │   ├── LoginPage.jsx        # Auth + demo login
│   │   │   ├── MapView.jsx          # Live issue map
│   │   │   ├── ReportIssue.jsx      # 3-step report wizard
│   │   │   ├── IssueDetail.jsx      # Timeline + RTI + voting
│   │   │   ├── CitizenDashboard.jsx # My issues + gamification
│   │   │   ├── OfficerDashboard.jsx # Issue management
│   │   │   ├── AdminPanel.jsx       # System administration
│   │   │   └── Analytics.jsx        # Charts + dept performance
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── IssueCard.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/AppContext.jsx    # Global state
│   │   └── utils/api.js             # Axios + mock data
│   └── package.json
│
├── backend/                     # Node.js + Express API
│   ├── src/
│   │   ├── models/
│   │   │   ├── Issue.js             # Full issue schema
│   │   │   ├── User.js              # User + gamification
│   │   │   └── Department.js        # Dept + negligence
│   │   ├── routes/
│   │   │   ├── auth.js              # Login + register
│   │   │   ├── issues.js            # Full CRUD + voting + RTI
│   │   │   ├── analytics.js         # Charts data
│   │   │   ├── departments.js       # Dept management
│   │   │   └── users.js             # Profile + leaderboard
│   │   ├── services/
│   │   │   ├── escalationEngine.js  # Auto-escalation cron
│   │   │   └── aiService.js         # Claude API integration
│   │   ├── middleware/auth.js        # JWT middleware
│   │   ├── app.js                   # Express + Socket.IO
│   │   └── seed.js                  # Sample data seeder
│   └── package.json
│
├── docs/
│   └── PITCH.md                 # 1-minute pitch
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- API keys (see .env.example)

### 1. Clone & Install

```bash
git clone <repo>

# Install backend
cd backend
npm install

# Install frontend
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your keys:
# MONGODB_URI, JWT_SECRET, ANTHROPIC_API_KEY, CLOUDINARY_*

# Frontend (optional for AI features)
cd ../frontend
echo "VITE_ANTHROPIC_API_KEY=your_key_here" > .env
```

### 3. Seed Database

```bash
cd backend
npm run seed
```

### 4. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev
# Runs on http://localhost:5000

# Terminal 2 - Frontend
cd frontend
npm run dev
# Runs on http://localhost:5173
```

### 5. Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| 🧑‍💼 Admin | admin@civicpulse.gov | password123 |
| 👤 Citizen | citizen1@demo.com | password123 |
| 👮 Officer | officer1@civic.gov | password123 |

---

## 🌐 API Endpoints

### Auth
```
POST /api/auth/register     Create account
POST /api/auth/login        Login
GET  /api/auth/me           Get current user
```

### Issues
```
GET    /api/issues          List issues (with filters)
POST   /api/issues          Create issue (AI analyzed)
GET    /api/issues/:id      Issue detail
PATCH  /api/issues/:id/status  Update status
POST   /api/issues/:id/vote    Upvote issue
POST   /api/issues/:id/comment Add comment
POST   /api/issues/:id/resolve-proof  Officer proof upload
GET    /api/issues/:id/rti  Generate RTI document
PATCH  /api/issues/:id/assign  Assign to officer
```

### Analytics
```
GET /api/analytics/overview     Stats overview
GET /api/analytics/departments  Dept performance
GET /api/analytics/heatmap      Map data
GET /api/analytics/leaderboard  Top citizens + depts
GET /api/analytics/predictive   Zone risk scores
```

---

## 🔌 Real-Time Events (Socket.IO)

```
new_issue          → Emitted when citizen files report
issue_updated      → Status change notification
issue_escalated    → Auto-escalation alert (critical)
```

---

## 🎤 1-Minute Pitch

> "Every day, millions of citizens suffer from potholes, garbage, broken streetlights — not because the government doesn't know, but because no one is accountable.
>
> **CivicPulse changes that.**
>
> Citizens report issues with a photo. Our AI instantly classifies the problem, detects fakes, assigns priority, and routes it to the right department.
>
> If unresolved in 24 hours? Auto-escalated to the Zone Officer. 72 hours? City Commissioner. 7 days? State Authority — and the department gets a public Negligence Score.
>
> Every step is transparent, tracked, and timestamped. Citizens vote to prioritize issues. Officers upload proof of resolution. AI verifies the fix.
>
> CivicPulse is the system that governments fear and citizens deserve. It's not just a complaint portal — it's an accountability engine."

---

## 🏆 Innovation Highlights

1. **AI-First**: Claude Vision for real classification, not keyword matching
2. **Escalation Engine**: Automated, time-based accountability ladder — no human bias
3. **Negligence Score**: Public shame score for underperforming departments
4. **RTI Generator**: One-click legal complaint generation
5. **Gamification**: Makes civic engagement addictive and rewarding
6. **Fake Detection**: Reduces spam while protecting genuine reporters
7. **Voice Input**: Accessible to citizens with limited literacy/mobility
8. **Offline-Ready Architecture**: Reports queued locally, synced on connectivity

---

## 📊 Database Schema Highlights

### Issue Schema
```js
{
  issueId, title, description, category, status, priority, severity,
  location: { type: 'Point', coordinates: [lng, lat], address, ward, zone },
  images: [{ url, type: 'before|after|evidence' }],
  aiAnalysis: { detectedCategory, confidence, severity, tags, isFakeDetected },
  escalationLevel: 0-3,
  escalationHistory: [{ from, to, reason, timestamp }],
  timeline: [{ status, actor, note, timestamp }],
  votes: [userId],
  resolutionProof: { image, note, verifiedAt },
  ...
}
```

---

## 🌍 Real-World Impact

- **Target Users**: 450M+ urban citizens in India
- **Target Adopters**: Municipal corporations, Smart City missions
- **Integration Ready**: BBMP, MCGM, CMC, state portals
- **RTI Compliance**: Generates legally formatted RTI applications
- **DPDP Ready**: Privacy-conscious design

---

## 👨‍💻 Team

Built with ❤️ for hackathon — CivicPulse 2025

---

*"Technology in service of democracy."*
