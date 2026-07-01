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
