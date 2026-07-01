import { createClient } from "@/lib/supabase/server";
import type {
  Market,
  MarketCategory,
  MarketOption,
  MarketView,
  OptionTally,
  Prediction,
} from "@/lib/supabase/types";
import { CATEGORY_LABELS, CLOSING_SOON_HOURS } from "@/lib/categories";

// Re-export so server pages can keep importing these from "@/lib/queries".
export { CATEGORY_LABELS, CLOSING_SOON_HOURS };

type MarketRow = Market & { market_options: MarketOption[] };

function buildTallies(
  options: MarketOption[],
  counts: Map<string, number>,
): { tallies: OptionTally[]; total: number } {
  const total = options.reduce((sum, o) => sum + (counts.get(o.id) ?? 0), 0);
  const tallies: OptionTally[] = options
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((o) => {
      const count = counts.get(o.id) ?? 0;
      return {
        option_id: o.id,
        label: o.label,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });
  return { tallies, total };
}

async function assembleViews(
  rows: MarketRow[],
): Promise<MarketView[]> {
  const supabase = createClient();
  if (!supabase || rows.length === 0) {
    return rows.map((r) => ({
      ...r,
      tallies: buildTallies(r.market_options ?? [], new Map()).tallies,
      total_picks: 0,
      user_option_id: null,
    }));
  }

  const ids = rows.map((r) => r.id);

  // Aggregate per-option counts (SECURITY DEFINER RPC — no row leakage).
  const countsByMarket = new Map<string, Map<string, number>>();
  try {
    const { data } = await supabase.rpc("market_option_tallies", {
      _market_ids: ids,
    });
    for (const row of (data ?? []) as {
      market_id: string;
      option_id: string;
      cnt: number;
    }[]) {
      if (!countsByMarket.has(row.market_id))
        countsByMarket.set(row.market_id, new Map());
      countsByMarket.get(row.market_id)!.set(row.option_id, Number(row.cnt));
    }
  } catch {
    // Function not present yet — fall back to empty tallies (0%).
  }

  // The signed-in user's own picks (RLS-permitted).
  const userPicks = new Map<string, string>();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    const { data } = await supabase
      .from("predictions")
      .select("market_id, option_id, status")
      .eq("user_id", user.id)
      .in("market_id", ids);
    for (const p of (data ?? []) as Pick<
      Prediction,
      "market_id" | "option_id"
    >[]) {
      userPicks.set(p.market_id, p.option_id);
    }
  }

  return rows.map((r) => {
    const { tallies, total } = buildTallies(
      r.market_options ?? [],
      countsByMarket.get(r.id) ?? new Map(),
    );
    return {
      ...r,
      tallies,
      total_picks: total,
      user_option_id: userPicks.get(r.id) ?? null,
    };
  });
}

export type MarketFilter = MarketCategory | "all" | "closing_soon";

export async function fetchMarkets(
  filter: MarketFilter = "all",
): Promise<MarketView[]> {
  const supabase = createClient();
  if (!supabase) return [];

  let query = supabase
    .from("markets")
    .select("*, market_options(*)")
    .in("status", ["open", "closed", "resolved"])
    .order("closes_at", { ascending: true });

  if (filter !== "all" && filter !== "closing_soon") {
    query = query.eq("category", filter);
  }
  if (filter === "closing_soon") {
    const cutoff = new Date(
      Date.now() + CLOSING_SOON_HOURS * 3600 * 1000,
    ).toISOString();
    query = query
      .eq("status", "open")
      .lte("closes_at", cutoff)
      .gte("closes_at", new Date().toISOString());
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return assembleViews(data as MarketRow[]);
}

export async function fetchFeaturedMarkets(
  limit = 4,
): Promise<MarketView[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("markets")
    .select("*, market_options(*)")
    .eq("status", "open")
    .order("closes_at", { ascending: true })
    .limit(limit);
  if (error || !data) return [];
  return assembleViews(data as MarketRow[]);
}

export async function fetchMarketBySlug(
  slug: string,
): Promise<MarketView | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("markets")
    .select("*, market_options(*)")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  const [view] = await assembleViews([data as MarketRow]);
  return view ?? null;
}

// ── user predictions (My Picks / activity) ───────────────
export type PredictionView = Prediction & {
  markets: (Market & { market_options: MarketOption[] }) | null;
};

export async function fetchUserPredictions(): Promise<PredictionView[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("predictions")
    .select("*, markets(*, market_options(*))")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });
  if (error || !data) return [];
  return data as PredictionView[];
}

// ── My Picks (enriched with real percentages) ────────────
export type MyPick = {
  id: string;
  status: Prediction["status"];
  is_correct: boolean | null;
  xp_awarded: number;
  updated_at: string;
  market_id: string;
  category: MarketCategory | null;
  title: string;
  market_status: Market["status"] | null;
  closes_at: string | null;
  resolved_at: string | null;
  settlement_rule: string | null;
  settlement_source_url: string | null;
  settlement_note: string | null;
  chosen_label: string | null;
  chosen_percentage: number;
  total_picks: number;
  winning_label: string | null;
};

export async function fetchMyPicks(): Promise<MyPick[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("predictions")
    .select("*, markets(*, market_options(*))")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });
  if (error || !data) return [];

  const rows = data as PredictionView[];
  const marketIds = Array.from(
    new Set(rows.map((r) => r.market_id).filter(Boolean)),
  );

  const countsByMarket = new Map<string, Map<string, number>>();
  if (marketIds.length > 0) {
    try {
      const { data: tallies } = await supabase.rpc("market_option_tallies", {
        _market_ids: marketIds,
      });
      for (const t of (tallies ?? []) as {
        market_id: string;
        option_id: string;
        cnt: number;
      }[]) {
        if (!countsByMarket.has(t.market_id))
          countsByMarket.set(t.market_id, new Map());
        countsByMarket.get(t.market_id)!.set(t.option_id, Number(t.cnt));
      }
    } catch {
      /* tallies unavailable → 0% */
    }
  }

  return rows.map((r) => {
    const m = r.markets;
    const options = m?.market_options ?? [];
    const counts = countsByMarket.get(r.market_id) ?? new Map();
    const total = options.reduce(
      (sum, o) => sum + (counts.get(o.id) ?? 0),
      0,
    );
    const chosen = options.find((o) => o.id === r.option_id) ?? null;
    const chosenCount = chosen ? (counts.get(chosen.id) ?? 0) : 0;
    const winning = options.find((o) => o.is_winning_option) ?? null;
    return {
      id: r.id,
      status: r.status,
      is_correct: r.is_correct,
      xp_awarded: r.xp_awarded,
      updated_at: r.updated_at,
      market_id: r.market_id,
      category: m?.category ?? null,
      title: m?.title ?? "Market",
      market_status: m?.status ?? null,
      closes_at: m?.closes_at ?? null,
      resolved_at: m?.resolved_at ?? null,
      settlement_rule: m?.settlement_rule ?? null,
      settlement_source_url: m?.settlement_source_url ?? null,
      settlement_note: m?.settlement_note ?? null,
      chosen_label: chosen?.label ?? null,
      chosen_percentage: total > 0 ? Math.round((chosenCount / total) * 100) : 0,
      total_picks: total,
      winning_label: winning?.label ?? null,
    };
  });
}

// ── market suggestions (own) ─────────────────────────────
export type MySuggestion = {
  id: string;
  title: string;
  description: string | null;
  category: MarketCategory;
  status: string;
  admin_note: string | null;
  created_at: string;
};

export async function fetchMySuggestions(): Promise<MySuggestion[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("market_suggestions")
    .select("id, title, description, category, status, admin_note, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as MySuggestion[];
}

// ── badges ───────────────────────────────────────────────
export type EarnedBadge = { key: string; name: string; description: string | null; awarded_at: string };

export async function fetchUserBadges(): Promise<EarnedBadge[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("user_badges")
    .select("awarded_at, badges(key, name, description)")
    .eq("user_id", user.id)
    .order("awarded_at", { ascending: false });
  if (error || !data) return [];
  return (data as unknown as {
    awarded_at: string;
    badges: { key: string; name: string; description: string | null } | null;
  }[])
    .filter((r) => r.badges)
    .map((r) => ({
      key: r.badges!.key,
      name: r.badges!.name,
      description: r.badges!.description,
      awarded_at: r.awarded_at,
    }));
}

// ── dashboard stats ──────────────────────────────────────
export type DashboardStats = {
  xp: number;
  accuracy: number | null; // null = not enough data
  correctPicks: number;
  activePicks: number;
  resolvedPicks: number;
  rank: number | null; // null = unranked
  hasProfile: boolean;
};

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const empty: DashboardStats = {
    xp: 0,
    accuracy: null,
    correctPicks: 0,
    activePicks: 0,
    resolvedPicks: 0,
    rank: null,
    hasProfile: false,
  };
  const supabase = createClient();
  if (!supabase) return empty;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return empty;

  const [{ data: profile }, { data: preds }] = await Promise.all([
    supabase.from("profiles").select("xp").eq("id", user.id).maybeSingle(),
    supabase.from("predictions").select("status").eq("user_id", user.id),
  ]);

  const rows = (preds ?? []) as { status: Prediction["status"] }[];
  const active = rows.filter(
    (p) => p.status === "active" || p.status === "locked",
  ).length;
  const resolved = rows.filter(
    (p) => p.status === "won" || p.status === "lost",
  ).length;
  const won = rows.filter((p) => p.status === "won").length;

  let rankRows: { user_id: string }[] = [];
  try {
    const { data } = await supabase.rpc("get_leaderboard", { _limit: 1000 });
    rankRows = (data ?? []) as { user_id: string }[];
  } catch {
    rankRows = [];
  }
  const idx = rankRows.findIndex((r) => r.user_id === user.id);

  return {
    xp: profile?.xp ?? 0,
    accuracy: resolved > 0 ? Math.round((won / resolved) * 100) : null,
    correctPicks: won,
    activePicks: active,
    resolvedPicks: resolved,
    rank: idx >= 0 ? idx + 1 : null,
    hasProfile: !!profile,
  };
}

// ── leaderboard ──────────────────────────────────────────
export type LeaderboardRow = {
  user_id: string;
  username: string | null;
  display_name: string | null;
  total_resolved: number;
  correct: number;
  accuracy: number;
  xp: number;
};

export async function fetchLeaderboard(
  limit = 100,
): Promise<LeaderboardRow[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("get_leaderboard", {
    _limit: limit,
  });
  if (error || !data) return [];
  return (data as LeaderboardRow[]).map((r) => ({
    ...r,
    total_resolved: Number(r.total_resolved),
    correct: Number(r.correct),
    accuracy: Number(r.accuracy),
  }));
}

// ── MangaPulse (internal platform signal only) ───────────
export type PulseData = {
  closingSoon: MarketView[];
  mostPredicted: MarketView[];
  recentlyAdded: MarketView[];
  recentlyResolved: MarketView[];
  hasAny: boolean;
};

export async function fetchPulse(): Promise<PulseData> {
  const supabase = createClient();
  const empty: PulseData = {
    closingSoon: [],
    mostPredicted: [],
    recentlyAdded: [],
    recentlyResolved: [],
    hasAny: false,
  };
  if (!supabase) return empty;

  const now = new Date().toISOString();
  const soon = new Date(
    Date.now() + CLOSING_SOON_HOURS * 3600 * 1000,
  ).toISOString();

  const [closing, recent, resolved] = await Promise.all([
    supabase
      .from("markets")
      .select("*, market_options(*)")
      .eq("status", "open")
      .gte("closes_at", now)
      .lte("closes_at", soon)
      .order("closes_at", { ascending: true })
      .limit(7),
    supabase
      .from("markets")
      .select("*, market_options(*)")
      .in("status", ["open"])
      .order("created_at", { ascending: false })
      .limit(4),
    supabase
      .from("markets")
      .select("*, market_options(*)")
      .eq("status", "resolved")
      .order("resolved_at", { ascending: false })
      .limit(4),
  ]);

  const closingViews = await assembleViews((closing.data ?? []) as MarketRow[]);
  const recentViews = await assembleViews((recent.data ?? []) as MarketRow[]);
  const resolvedViews = await assembleViews(
    (resolved.data ?? []) as MarketRow[],
  );

  // "Most predicted" derives from real tallies of the currently open set.
  const openForRanking = await fetchMarkets("all");
  const mostPredicted = openForRanking
    .filter((m) => m.total_picks > 0)
    .sort((a, b) => b.total_picks - a.total_picks)
    .slice(0, 4);

  const hasAny =
    closingViews.length > 0 ||
    recentViews.length > 0 ||
    resolvedViews.length > 0 ||
    mostPredicted.length > 0;

  return {
    closingSoon: closingViews,
    mostPredicted,
    recentlyAdded: recentViews,
    recentlyResolved: resolvedViews,
    hasAny,
  };
}
