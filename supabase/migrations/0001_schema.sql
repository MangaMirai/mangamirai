-- MangaMirai — core schema
-- All prediction/market/leaderboard data lives here. No seed rows are inserted
-- except the badge catalog (0004). There is no fake user/market/volume data.

create extension if not exists "pgcrypto";

-- ── profiles ─────────────────────────────────────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text unique,
  display_name  text,
  avatar_url    text,
  language      text not null default 'en',
  role          text not null default 'user' check (role in ('user','admin')),
  wallet_address text,
  token_status  text not null default 'not_connected',
  fee_tier      text not null default 'standard',
  xp            integer not null default 0 check (xp >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ── markets ──────────────────────────────────────────────
create table if not exists public.markets (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,
  title           text not null,
  description     text,
  category        text not null check (category in ('chapter','anime','rankings','characters','community')),
  market_type     text not null default 'free' check (market_type in ('free','token')),
  status          text not null default 'open' check (status in ('draft','open','closed','resolved','cancelled')),
  closes_at       timestamptz not null,
  resolved_at     timestamptz,
  settlement_rule text not null,
  settlement_source_url text,
  settlement_note text,
  platform_fee_bps integer not null default 200 check (platform_fee_bps between 0 and 1000),
  created_by      uuid references public.profiles(id) on delete set null,
  resolved_by     uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists markets_status_idx on public.markets(status);
create index if not exists markets_category_idx on public.markets(category);
create index if not exists markets_closes_at_idx on public.markets(closes_at);

-- ── market_options ───────────────────────────────────────
create table if not exists public.market_options (
  id               uuid primary key default gen_random_uuid(),
  market_id        uuid not null references public.markets(id) on delete cascade,
  label            text not null,
  sort_order       integer not null default 0,
  is_winning_option boolean not null default false,
  created_at       timestamptz not null default now()
);
create index if not exists market_options_market_idx on public.market_options(market_id);

-- ── predictions ──────────────────────────────────────────
create table if not exists public.predictions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  market_id   uuid not null references public.markets(id) on delete cascade,
  option_id   uuid not null references public.market_options(id) on delete cascade,
  status      text not null default 'active' check (status in ('active','locked','won','lost','cancelled')),
  is_correct  boolean,
  xp_awarded  integer not null default 0 check (xp_awarded >= 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, market_id)
);
create index if not exists predictions_market_idx on public.predictions(market_id);
create index if not exists predictions_user_idx on public.predictions(user_id);
create index if not exists predictions_option_idx on public.predictions(option_id);

-- ── token_positions (only written after a real on-chain tx) ───
create table if not exists public.token_positions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  market_id   uuid not null references public.markets(id) on delete cascade,
  option_id   uuid not null references public.market_options(id) on delete cascade,
  wallet_address text not null,
  amount      numeric not null default 0 check (amount >= 0),
  transaction_signature text unique,
  status      text not null default 'pending' check (status in ('pending','confirmed','claimable','claimed','refunded','failed')),
  claimed_at  timestamptz,
  claim_transaction_signature text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists token_positions_user_idx on public.token_positions(user_id);
create index if not exists token_positions_market_idx on public.token_positions(market_id);

-- ── market_suggestions ───────────────────────────────────
create table if not exists public.market_suggestions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  description text,
  category    text not null check (category in ('chapter','anime','rankings','characters','community')),
  proposed_options jsonb not null,
  proposed_closes_at timestamptz,
  status      text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists market_suggestions_status_idx on public.market_suggestions(status);

-- ── badges + user_badges ─────────────────────────────────
create table if not exists public.badges (
  id          uuid primary key default gen_random_uuid(),
  key         text unique not null,
  name        text not null,
  description text,
  created_at  timestamptz not null default now()
);

create table if not exists public.user_badges (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  badge_id   uuid not null references public.badges(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  unique (user_id, badge_id)
);
create index if not exists user_badges_user_idx on public.user_badges(user_id);

-- ── audit_logs ───────────────────────────────────────────
create table if not exists public.audit_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references public.profiles(id) on delete set null,
  action      text not null,
  entity_type text not null,
  entity_id   uuid,
  metadata    jsonb not null default '{}',
  created_at  timestamptz not null default now()
);
create index if not exists audit_logs_created_idx on public.audit_logs(created_at desc);
