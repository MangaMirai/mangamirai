-- MangaMirai — full schema (generated: concatenation of migrations 0001–0006)
-- Paste this whole file into the Supabase SQL editor and run once.


-- ═══════════════════════════════════════════════════════════════
-- 0001_schema.sql
-- ═══════════════════════════════════════════════════════════════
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


-- ═══════════════════════════════════════════════════════════════
-- 0002_functions.sql
-- ═══════════════════════════════════════════════════════════════
-- MangaMirai — functions & triggers

-- ── is_admin(): SECURITY DEFINER avoids RLS recursion on profiles ──
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ── handle_new_user(): auto-create a profile on signup ──
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  final_username text;
begin
  base_username := regexp_replace(lower(split_part(coalesce(new.email, ''), '@', 1)), '[^a-z0-9_]', '', 'g');
  if base_username = '' then
    base_username := 'reader';
  end if;
  -- append a short suffix from the user id to avoid collisions
  final_username := base_username || '_' || substr(new.id::text, 1, 4);

  insert into public.profiles (id, username, display_name)
  values (new.id, final_username, base_username)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ── profile guard: block non-admin role escalation, bump updated_at ──
create or replace function public.enforce_profile_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard
before update on public.profiles
for each row execute function public.enforce_profile_guard();

-- ── generic updated_at bump for market rows ──
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists markets_touch on public.markets;
create trigger markets_touch before update on public.markets
for each row execute function public.touch_updated_at();

drop trigger if exists predictions_touch on public.predictions;
create trigger predictions_touch before update on public.predictions
for each row execute function public.touch_updated_at();

-- ── resolve_market(): admin-only atomic resolution + XP award ──
-- Correct pick: +10 XP. Incorrect resolved pick: +1 XP participation.
create or replace function public.resolve_market(
  _market_id uuid,
  _winning_option_id uuid,
  _source_url text default null,
  _note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _status text;
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;

  select status into _status from public.markets where id = _market_id for update;
  if _status is null then
    raise exception 'market not found';
  end if;
  if _status = 'resolved' then
    raise exception 'market already resolved';
  end if;
  if _status = 'cancelled' then
    raise exception 'market is cancelled';
  end if;

  if not exists (
    select 1 from public.market_options
    where id = _winning_option_id and market_id = _market_id
  ) then
    raise exception 'winning option does not belong to market';
  end if;

  -- flag winning option
  update public.market_options
  set is_winning_option = (id = _winning_option_id)
  where market_id = _market_id;

  -- grade predictions
  update public.predictions p
  set is_correct = (p.option_id = _winning_option_id),
      status = case when p.option_id = _winning_option_id then 'won' else 'lost' end,
      xp_awarded = case when p.option_id = _winning_option_id then 10 else 1 end,
      updated_at = now()
  where p.market_id = _market_id and p.status in ('active','locked');

  -- award XP to profiles for this market
  update public.profiles pr
  set xp = pr.xp + sub.total, updated_at = now()
  from (
    select user_id, sum(xp_awarded) as total
    from public.predictions
    where market_id = _market_id
    group by user_id
  ) sub
  where pr.id = sub.user_id and sub.total > 0;

  -- mark market resolved
  update public.markets
  set status = 'resolved',
      resolved_at = now(),
      resolved_by = auth.uid(),
      settlement_source_url = coalesce(_source_url, settlement_source_url),
      settlement_note = coalesce(_note, settlement_note),
      updated_at = now()
  where id = _market_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'resolve_market', 'market', _market_id,
          jsonb_build_object('winning_option_id', _winning_option_id));
end;
$$;

-- ── cancel_market(): admin-only, no XP awarded ──
create or replace function public.cancel_market(_market_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;

  update public.predictions
  set status = 'cancelled', is_correct = null, xp_awarded = 0, updated_at = now()
  where market_id = _market_id and status in ('active','locked');

  update public.markets
  set status = 'cancelled', updated_at = now()
  where id = _market_id and status <> 'resolved';

  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (auth.uid(), 'cancel_market', 'market', _market_id);
end;
$$;


-- ═══════════════════════════════════════════════════════════════
-- 0003_rls.sql
-- ═══════════════════════════════════════════════════════════════
-- MangaMirai — Row Level Security
-- Enable RLS on every table, then add least-privilege policies.

alter table public.profiles          enable row level security;
alter table public.markets           enable row level security;
alter table public.market_options    enable row level security;
alter table public.predictions       enable row level security;
alter table public.token_positions   enable row level security;
alter table public.market_suggestions enable row level security;
alter table public.badges            enable row level security;
alter table public.user_badges       enable row level security;
alter table public.audit_logs        enable row level security;

-- ── profiles ─────────────────────────────────────────────
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
-- Role escalation is blocked by the enforce_profile_guard() trigger.

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ── markets ──────────────────────────────────────────────
drop policy if exists markets_select on public.markets;
create policy markets_select on public.markets
  for select using (status <> 'draft' or public.is_admin());

drop policy if exists markets_admin_all on public.markets;
create policy markets_admin_all on public.markets
  for all using (public.is_admin()) with check (public.is_admin());

-- ── market_options ───────────────────────────────────────
drop policy if exists market_options_select on public.market_options;
create policy market_options_select on public.market_options
  for select using (
    exists (
      select 1 from public.markets m
      where m.id = market_id and (m.status <> 'draft' or public.is_admin())
    )
  );

drop policy if exists market_options_admin_all on public.market_options;
create policy market_options_admin_all on public.market_options
  for all using (public.is_admin()) with check (public.is_admin());

-- ── predictions ──────────────────────────────────────────
drop policy if exists predictions_select_own on public.predictions;
create policy predictions_select_own on public.predictions
  for select using (user_id = auth.uid() or public.is_admin());

-- Insert: only for self, only on an open market, and only with neutral
-- privileged fields (no self-awarded XP / correctness).
drop policy if exists predictions_insert_own on public.predictions;
create policy predictions_insert_own on public.predictions
  for insert with check (
    user_id = auth.uid()
    and status = 'active'
    and is_correct is null
    and xp_awarded = 0
    and exists (select 1 from public.markets m where m.id = market_id and m.status = 'open')
    and exists (select 1 from public.market_options o where o.id = option_id and o.market_id = market_id)
  );

-- Update: change your pick only while the market is open; cannot flip
-- privileged fields (status must stay active, is_correct null, xp 0).
drop policy if exists predictions_update_own on public.predictions;
create policy predictions_update_own on public.predictions
  for update
  using (
    user_id = auth.uid()
    and exists (select 1 from public.markets m where m.id = market_id and m.status = 'open')
  )
  with check (
    user_id = auth.uid()
    and status = 'active'
    and is_correct is null
    and xp_awarded = 0
    and exists (select 1 from public.markets m where m.id = market_id and m.status = 'open')
    and exists (select 1 from public.market_options o where o.id = option_id and o.market_id = market_id)
  );
-- Grading (won/lost/xp) happens only through resolve_market() (SECURITY DEFINER).

drop policy if exists predictions_admin_all on public.predictions;
create policy predictions_admin_all on public.predictions
  for all using (public.is_admin()) with check (public.is_admin());

-- ── token_positions ──────────────────────────────────────
-- Users may only READ their own positions. All writes go through trusted
-- server-side code after verifying an on-chain transaction signature.
drop policy if exists token_positions_select_own on public.token_positions;
create policy token_positions_select_own on public.token_positions
  for select using (user_id = auth.uid() or public.is_admin());

-- ── market_suggestions ───────────────────────────────────
drop policy if exists suggestions_insert_own on public.market_suggestions;
create policy suggestions_insert_own on public.market_suggestions
  for insert with check (user_id = auth.uid() and status = 'pending');

drop policy if exists suggestions_select_own on public.market_suggestions;
create policy suggestions_select_own on public.market_suggestions
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists suggestions_admin_update on public.market_suggestions;
create policy suggestions_admin_update on public.market_suggestions
  for update using (public.is_admin()) with check (public.is_admin());

-- ── badges ───────────────────────────────────────────────
drop policy if exists badges_select on public.badges;
create policy badges_select on public.badges
  for select using (true);

drop policy if exists badges_admin_all on public.badges;
create policy badges_admin_all on public.badges
  for all using (public.is_admin()) with check (public.is_admin());

-- ── user_badges ──────────────────────────────────────────
drop policy if exists user_badges_select_own on public.user_badges;
create policy user_badges_select_own on public.user_badges
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists user_badges_admin_all on public.user_badges;
create policy user_badges_admin_all on public.user_badges
  for all using (public.is_admin()) with check (public.is_admin());

-- ── audit_logs ───────────────────────────────────────────
drop policy if exists audit_logs_admin_select on public.audit_logs;
create policy audit_logs_admin_select on public.audit_logs
  for select using (public.is_admin());


-- ═══════════════════════════════════════════════════════════════
-- 0004_seed_badges.sql
-- ═══════════════════════════════════════════════════════════════
-- MangaMirai — badge catalog (the only seed data; not user/market data)

insert into public.badges (key, name, description) values
  ('first_pick',   'First Pick',   'Made your first prediction.'),
  ('sharp_reader', 'Sharp Reader', 'Reached 70% accuracy over 10+ resolved predictions.'),
  ('arc_prophet',  'Arc Prophet',  'Correctly predicted 25 resolved markets.'),
  ('anime_oracle', 'Anime Oracle', 'Correctly predicted 10 anime-category markets.'),
  ('top_100',      'Top 100',      'Ranked in the top 100 of the leaderboard.'),
  ('founder',      'Founder',      'Early supporter of MangaMirai.')
on conflict (key) do nothing;


-- ═══════════════════════════════════════════════════════════════
-- 0005_aggregates.sql
-- ═══════════════════════════════════════════════════════════════
-- MangaMirai — aggregate read functions
-- RLS hides other users' individual predictions. These SECURITY DEFINER
-- functions expose ONLY aggregate counts + public profile fields, so market
-- percentages and the leaderboard can be computed without leaking rows.

-- Per-option pick counts for a set of markets. Cancelled picks are excluded.
create or replace function public.market_option_tallies(_market_ids uuid[])
returns table(market_id uuid, option_id uuid, cnt bigint)
language sql
security definer
set search_path = public
stable
as $$
  select p.market_id, p.option_id, count(*)::bigint
  from public.predictions p
  where p.market_id = any(_market_ids)
    and p.status in ('active','locked','won','lost')
  group by p.market_id, p.option_id;
$$;

-- Leaderboard from resolved predictions only. Users with zero resolved
-- predictions are excluded, so the board is empty until the first resolution.
create or replace function public.get_leaderboard(_limit int default 100)
returns table(
  user_id uuid,
  username text,
  display_name text,
  avatar_url text,
  total_resolved bigint,
  correct bigint,
  accuracy numeric,
  xp integer
)
language sql
security definer
set search_path = public
stable
as $$
  select
    pr.id,
    pr.username,
    pr.display_name,
    pr.avatar_url,
    count(*) filter (where p.status in ('won','lost')) as total_resolved,
    count(*) filter (where p.status = 'won') as correct,
    round(
      100.0 * count(*) filter (where p.status = 'won')
      / nullif(count(*) filter (where p.status in ('won','lost')), 0)
    , 0) as accuracy,
    pr.xp
  from public.profiles pr
  join public.predictions p on p.user_id = pr.id
  where p.status in ('won','lost')
  group by pr.id
  having count(*) filter (where p.status in ('won','lost')) > 0
  order by correct desc, accuracy desc nulls last, pr.xp desc
  limit _limit;
$$;

grant execute on function public.market_option_tallies(uuid[]) to anon, authenticated;
grant execute on function public.get_leaderboard(int) to anon, authenticated;


-- ═══════════════════════════════════════════════════════════════
-- 0006_lifecycle_badges.sql
-- ═══════════════════════════════════════════════════════════════
-- MangaMirai — market lifecycle automation + badge awarding

-- ── close_due_markets(): flip open→closed and active→locked at the deadline ──
-- Called by a scheduled job (Vercel Cron route or pg_cron). Idempotent.
create or replace function public.close_due_markets()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  _count integer;
begin
  update public.markets
  set status = 'closed', updated_at = now()
  where status = 'open' and closes_at <= now();
  get diagnostics _count = row_count;

  update public.predictions
  set status = 'locked', updated_at = now()
  where status = 'active'
    and market_id in (select id from public.markets where status = 'closed');

  return _count;
end;
$$;

grant execute on function public.close_due_markets() to service_role;

-- ── award_user_badges(): grant any newly-earned badges to a user ──
-- Safe to call repeatedly (on conflict do nothing). Founder + Top 100 remain
-- admin-awarded and are intentionally not granted here.
create or replace function public.award_user_badges(_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _resolved integer;
  _correct integer;
  _anime_correct integer;
begin
  select
    count(*) filter (where status in ('won','lost')),
    count(*) filter (where status = 'won')
  into _resolved, _correct
  from public.predictions
  where user_id = _user_id;

  select count(*) into _anime_correct
  from public.predictions p
  join public.markets m on m.id = p.market_id
  where p.user_id = _user_id and p.status = 'won' and m.category = 'anime';

  -- First Pick: any prediction made
  if exists (select 1 from public.predictions where user_id = _user_id) then
    insert into public.user_badges (user_id, badge_id)
    select _user_id, id from public.badges where key = 'first_pick'
    on conflict do nothing;
  end if;

  -- Sharp Reader: >= 70% accuracy over 10+ resolved
  if _resolved >= 10 and _correct::numeric / _resolved >= 0.70 then
    insert into public.user_badges (user_id, badge_id)
    select _user_id, id from public.badges where key = 'sharp_reader'
    on conflict do nothing;
  end if;

  -- Arc Prophet: 25 correct resolved
  if _correct >= 25 then
    insert into public.user_badges (user_id, badge_id)
    select _user_id, id from public.badges where key = 'arc_prophet'
    on conflict do nothing;
  end if;

  -- Anime Oracle: 10 correct anime-category
  if _anime_correct >= 10 then
    insert into public.user_badges (user_id, badge_id)
    select _user_id, id from public.badges where key = 'anime_oracle'
    on conflict do nothing;
  end if;
end;
$$;

-- Award "First Pick" the moment a user makes their first prediction.
create or replace function public.on_prediction_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.award_user_badges(new.user_id);
  return new;
end;
$$;

drop trigger if exists predictions_award_first_pick on public.predictions;
create trigger predictions_award_first_pick
after insert on public.predictions
for each row execute function public.on_prediction_created();

-- ── resolve_market(): same as 0002 + badge awarding for affected users ──
create or replace function public.resolve_market(
  _market_id uuid,
  _winning_option_id uuid,
  _source_url text default null,
  _note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _status text;
  _uid uuid;
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;

  select status into _status from public.markets where id = _market_id for update;
  if _status is null then raise exception 'market not found'; end if;
  if _status = 'resolved' then raise exception 'market already resolved'; end if;
  if _status = 'cancelled' then raise exception 'market is cancelled'; end if;

  if not exists (
    select 1 from public.market_options
    where id = _winning_option_id and market_id = _market_id
  ) then
    raise exception 'winning option does not belong to market';
  end if;

  update public.market_options
  set is_winning_option = (id = _winning_option_id)
  where market_id = _market_id;

  update public.predictions p
  set is_correct = (p.option_id = _winning_option_id),
      status = case when p.option_id = _winning_option_id then 'won' else 'lost' end,
      xp_awarded = case when p.option_id = _winning_option_id then 10 else 1 end,
      updated_at = now()
  where p.market_id = _market_id and p.status in ('active','locked');

  update public.profiles pr
  set xp = pr.xp + sub.total, updated_at = now()
  from (
    select user_id, sum(xp_awarded) as total
    from public.predictions
    where market_id = _market_id
    group by user_id
  ) sub
  where pr.id = sub.user_id and sub.total > 0;

  update public.markets
  set status = 'resolved',
      resolved_at = now(),
      resolved_by = auth.uid(),
      settlement_source_url = coalesce(_source_url, settlement_source_url),
      settlement_note = coalesce(_note, settlement_note),
      updated_at = now()
  where id = _market_id;

  -- award any newly-earned badges to everyone who participated
  for _uid in
    select distinct user_id from public.predictions where market_id = _market_id
  loop
    perform public.award_user_badges(_uid);
  end loop;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'resolve_market', 'market', _market_id,
          jsonb_build_object('winning_option_id', _winning_option_id));
end;
$$;

-- ── Optional: pg_cron alternative to the Vercel Cron route ──
-- If you prefer in-database scheduling, enable pg_cron in the dashboard and run:
--   select cron.schedule('close-due-markets', '*/10 * * * *',
--     $$ select public.close_due_markets(); $$);

