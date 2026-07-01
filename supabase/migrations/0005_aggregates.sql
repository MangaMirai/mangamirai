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
