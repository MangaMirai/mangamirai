# MangaMirai 未来

**Predict what happens next in manga.**

MangaMirai turns manga theories into simple prediction markets. Users make picks, track accuracy, earn XP, climb leaderboards, and use the platform token for payments, market credits, badges, and premium access.

A spoiler-safe, fan-powered prediction platform with a minimal, premium, traditional-Japanese ink-and-paper aesthetic.

---

A real prediction-market MVP: Supabase-backed, auth-protected, admin-controlled,
with a Solana wallet connection. No fake data — every stat, market, percentage,
and leaderboard row comes from the database, with clean empty states until data
exists. The business model is a small **platform fee** on resolved markets, not
a subscription.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** — custom ink/paper design system, class-based dark mode
- **Framer Motion** — subtle scroll + hover animations
- **Supabase** — Postgres, Auth, RLS, `@supabase/ssr`
- **Solana wallet adapter** — Phantom & Wallet-Standard wallets
- **zod** validation · **sonner** toasts
- EN / JP language toggle + paper-white / ink-dark theme toggle

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in Supabase (+ optional Solana) values
npm run dev                  # http://localhost:3000
npm run build                # production build
```

Without env values the app runs in **preview mode**: it's fully browsable but
shows empty states (no fake data). Connect Supabase and apply the migrations to
go live — see [`supabase/README.md`](supabase/README.md).

## Backend

- **Migrations & RLS**: [`supabase/migrations`](supabase/migrations) — 9 tables,
  row-level security, `handle_new_user` trigger, and a `resolve_market`
  function that grades predictions and awards XP atomically.
- **Data layer**: [`src/lib/queries.ts`](src/lib/queries.ts) — market views with
  real percentages, dashboard stats, leaderboard, MangaPulse, all with graceful
  empty fallbacks.
- **Admin**: `/admin` (admin role only) — create, open, close, cancel, edit, and
  resolve markets; review community suggestions.
- **XP**: correct pick +10, incorrect resolved pick +1, cancelled 0.

### First admin
Sign up in the app, then run in Supabase SQL:
```sql
update public.profiles set role = 'admin' where username = 'your_username';
```

## Pages

| Route | Description |
| --- | --- |
| `/` | Landing — hero, live predictions, how it works, MangaPulse, token utility, pricing, FAQ, CTA |
| `/dashboard` | Overview — Mirai Score, accuracy, rank, XP progress, featured markets, activity |
| `/dashboard/explore` | Prediction markets with category filters |
| `/dashboard/picks` | Active & resolved picks with probability and XP |
| `/dashboard/pulse` | MangaPulse daily briefing |
| `/dashboard/leaderboard` | Top readers by XP / accuracy / streak |
| `/dashboard/profile` | Avatar, wallet, badges, prediction history |
| `/dashboard/settings` | Account, preferences, notifications, wallet |
| `/signin`, `/signup` | Split-screen paper-aesthetic auth |

## Design system

Colors: Ink Black `#0B0B0B` · Paper White `#F7F3EA` · Soft Gray `#E8E2D6` · Muted Red `#B3261E` · Charcoal `#222222` · Gold `#C9A227`.
Fonts: **Inter** (English UI) · **Noto Serif JP** (Japanese accents).

All illustrations and icons are original, abstract, and Japanese/manga-inspired. **No copyrighted titles, characters, panels, or IP** are used anywhere — all market data is fictional.

## Project structure

```
src/
  app/                     # App Router pages + layouts
    dashboard/             # authenticated app routes
    signin/ signup/        # auth routes
  components/
    auth/                  # AuthShell, AuthForm
    brand/                 # Logo, Hanko seal
    cards/                 # MarketCard
    dashboard/             # Sidebar, header, mobile nav, StatCard
    illustrations/         # HeroIllustration (SVG)
    landing/               # marketing sections
    layout/                # PublicHeader, Footer, toggles
    ui/                    # Icons, Reveal, ProbabilityBar
  lib/
    mockData.ts            # domain data (maps to future tables)
    i18n.tsx               # EN/JP context
    theme.tsx              # light/dark context
```

### Backend-ready

`src/lib/mockData.ts` mirrors a future database schema (markets, picks, users, leaderboard). Auth is mocked in `AuthForm` and can be swapped for Supabase/Clerk without touching the UI.
