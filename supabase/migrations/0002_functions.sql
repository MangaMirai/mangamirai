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
