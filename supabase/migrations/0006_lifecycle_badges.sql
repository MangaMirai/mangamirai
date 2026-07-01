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
