# FocusPet 🐻

> AI-powered focus companion with virtual pet mechanics. Built with Next.js 14, TypeScript, Prisma, Supabase, and Anthropic AI.

---

## Tech Stack

| Layer         | Technology                         |
|---------------|------------------------------------|
| Framework     | Next.js 14 (App Router)            |
| Language      | TypeScript (strict mode)           |
| Styling       | Tailwind CSS                       |
| Database      | PostgreSQL via Supabase            |
| ORM           | Prisma                             |
| Auth          | Auth.js v5 (Credentials + Google)  |
| State         | Zustand                            |
| AI            | Anthropic Claude Haiku             |
| Payments      | Stripe (disabled by default)       |
| Deploy        | Vercel                             |

---

## Project Structure

```
focuspet/
├── app/
│   ├── (auth)/           # Login, Register (unauthenticated)
│   ├── (app)/            # Protected app screens
│   │   ├── home/         # Dashboard
│   │   ├── focus/        # Timer + session
│   │   ├── shop/         # Items store
│   │   ├── coach/        # AI chat + weekly plan
│   │   ├── insights/     # Analytics + heatmap
│   │   ├── planner/      # AI goal planner
│   │   ├── profile/      # User + pet details
│   │   └── premium/      # Paywall
│   └── api/
│       ├── auth/         # Auth.js handler
│       ├── ai/           # coach, plan, insights
│       ├── sessions/     # Session history
│       └── stripe/       # Webhook (disabled)
├── actions/              # Server Actions (auth, pet, session)
├── components/           # Reusable components
├── hooks/                # useTimer
├── lib/                  # db, auth, ai, stripe, utils
├── prisma/               # Schema + seed
├── store/                # Zustand stores
└── types/                # Shared TypeScript types
```

---

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/yourname/focuspet.git
cd focuspet
npm install
```

### 2. Environment variables

```bash
cp .env.example .env.local
```

Fill in:
- `DATABASE_URL` — Supabase transaction pooler URL (port **6543**)
- `DIRECT_URL` — Supabase direct URL (port **5432**)
- `AUTH_SECRET` — `openssl rand -base64 32`
- `AUTH_GOOGLE_ID` + `AUTH_GOOGLE_SECRET` — from Google Cloud Console

### 3. Database setup

```bash
npm run db:push      # push schema to Supabase
npm run db:seed      # create demo user
```

### 4. Run dev

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

**Demo account:** `demo@focuspet.app` / `demo123456`

---

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create project → APIs & Services → Credentials → Create OAuth 2.0 Client ID
3. Application type: **Web application**
4. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (dev)
   - `https://yourdomain.vercel.app/api/auth/callback/google` (prod)
5. Copy Client ID and Secret to `.env.local`

---

## Supabase Setup

1. Create project at [supabase.com](https://supabase.com)
2. Project Settings → Database → **Connection string**
3. Copy **Transaction** pooler URL (port 6543) → `DATABASE_URL`
4. Copy **Session** pooler URL (port 5432) → `DIRECT_URL`
5. Enable **pgbouncer** on transaction URL

---

## Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Required environment variables in Vercel dashboard:**
- All variables from `.env.example`
- Set `AUTH_URL` to your production domain: `https://focuspet.vercel.app`

---

## Enabling Stripe (Phase 5)

1. Create products in [Stripe Dashboard](https://dashboard.stripe.com)
2. Copy price IDs to `.env.local`
3. Set `STRIPE_ENABLED=true`
4. Set up webhook endpoint: `https://yourdomain.com/api/stripe/webhook`
5. Add `STRIPE_WEBHOOK_SECRET` to `.env.local`

---

## Adding AI (Anthropic)

1. Get API key from [console.anthropic.com](https://console.anthropic.com)
2. Add `ANTHROPIC_API_KEY=sk-ant-...` to `.env.local`
3. AI features will auto-activate (coach, insights, planner)

Without the key, AI endpoints return a graceful error — the app still works.

---

## Development Commands

```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm run type-check    # TypeScript check (no emit)
npm run lint          # ESLint
npm run db:push       # Push schema (no migration file)
npm run db:migrate    # Create + run migration
npm run db:studio     # Open Prisma Studio
npm run db:seed       # Seed demo data
```

---

## Phase Roadmap

- [x] **Phase 1** — Foundation: schema, auth, stores, server actions
- [x] **Phase 2** — UI: all screens, pet SVG, timer, shop, coach, insights
- [ ] **Phase 3** — Polish: animations, onboarding, evolution ceremony
- [ ] **Phase 4** — Real-time: wellness decay cron, push notifications
- [ ] **Phase 5** — Monetization: Stripe live, App Store build

---

## Architecture Decisions

| Decision | Reason |
|----------|--------|
| Server Components for data fetching | Zero client-side loading spinners for initial data |
| Zustand over Context | Simpler, no re-render hell, devtools support |
| Server Actions over API routes (for mutations) | Type-safe, no extra endpoint, works with `useTransition` |
| JWT sessions | Required for Credentials provider with Auth.js v5 |
| `DATABASE_URL` with pgbouncer | Vercel serverless functions exhaust connection pools without it |
| `DIRECT_URL` for migrations | pgbouncer doesn't support DDL statements |
