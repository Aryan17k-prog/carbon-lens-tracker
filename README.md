# CarbonIQ — Carbon Footprint Awareness Platform

> **Enterprise-grade carbon footprint tracking** with AI-powered insights, gamification, and scientific emission factors.

![Dark Mode Dashboard](./docs/screenshot.png)

---

## 🌍 Features

| Feature | Details |
|---------|---------|
| **Multi-Step Calculator** | Electricity, transport (7 types), flights (class + RFI uplift), diet (5 types) |
| **IPCC/EPA Engine** | Deterministic, offline-capable emission calculation — no API needed |
| **Gemini AI Insights** | Async, personalized eco-concierge reduction strategies |
| **Gamification** | XP system, 9 badges, daily challenges, streak tracking |
| **SVG Donut Chart** | Dynamic neon glow: Emerald (low) → Amber (medium) → Rose (high) |
| **Supabase Auth** | Email/password + Google/GitHub OAuth |
| **Dark Mode First** | Obsidian canvas, glassmorphism cards, animated particle hero |

---

## 🏗️ Architecture

```
promptwar challenge3/
├── frontend/        # React + TypeScript + Vite + Tailwind v4
├── backend/         # FastAPI + Python 3.12 + Pydantic v2
└── supabase/        # SQL schema migration
```

---

## 🚀 Quick Start

### 1. Supabase Setup
1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy your **Project URL** and **anon key** (for frontend) + **service role key** (for backend)
4. Enable Google/GitHub OAuth in Supabase Dashboard → Authentication → Providers

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env with your Supabase URL, keys, and Gemini API key

# Run development server
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend

# Configure environment
copy .env.example .env
# Edit .env with your Supabase URL and anon key

# Install dependencies
npm install

# Run development server
npm run dev
```

App: http://localhost:5173

---

## 🧪 Running Tests

```bash
cd backend
pip install -r requirements.txt

# Run all unit tests (no environment variables needed)
pytest app/tests/ -v
```

Tests cover:
- IPCC/EPA emission engine (15 unit tests — all math, no mocking)
- Gamification XP/level/badge logic
- Streak calculation

---

## 🌱 Emission Factors

All emission factors follow **IPCC AR6** and **EPA** standards:

| Category | Factor | Source |
|----------|--------|--------|
| Grid electricity | 0.233 kg CO₂/kWh | IEA Global Average |
| Petrol car | 0.21 kg CO₂/km | EPA |
| Diesel car | 0.17 kg CO₂/km | EPA |
| Hybrid | 0.105 kg CO₂/km | EPA |
| EV (grid) | 0.053 kg CO₂/km | EPA |
| Short-haul flight | 0.255 kg CO₂/km/pax × 1.9 RFI | IPCC AR6 |
| Long-haul flight | 0.195 kg CO₂/km/pax × 1.9 RFI | IPCC AR6 |
| Vegan diet | 1.1 kg CO₂/day | Oxford/Poore & Nemecek |
| Meat-heavy diet | 3.3 kg CO₂/day | Oxford/Poore & Nemecek |

---

## 🎮 Gamification

| Badge | Trigger | XP |
|-------|---------|-----|
| 🌱 Green Sprout | First log | +200 |
| ⚔️ Eco Warrior | 7-day streak | +200 |
| ☀️ Solar Rider | EV commute logged | +200 |
| 🥦 Plant Powered | Vegan diet 3× | +200 |
| 💥 Carbon Buster | Reduce footprint 20% | +200 |
| ✈️ Sky Guardian | Zero flights/month | +200 |

**XP Rates:**
- Daily log: +50 XP
- Streak bonus: +25 XP/day
- Challenge complete: +100 XP
- Badge unlock: +200 XP

---

## 🔑 Environment Variables

### Backend (`backend/.env`)
```
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
GEMINI_API_KEY=AIza...          # Optional — fallback works without it
SECRET_KEY=your-jwt-secret
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_API_BASE_URL=http://localhost:8000
```

---

## 📄 License

MIT © 2024 CarbonIQ
