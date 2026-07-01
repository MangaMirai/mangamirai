import { createClient } from "@/lib/supabase/server";
import type {
  Market,
  MarketOption,
  MarketSuggestion,
} from "@/lib/supabase/types";

export type AdminMarket = Market & {
  market_options: MarketOption[];
  total_picks: number;
};

async function attachCounts(
  rows: (Market & { market_options: MarketOption[] })[],
): Promise<AdminMarket[]> {
  const supabase = createClient();
  if (!supabase || rows.length === 0)
    return rows.map((r) => ({ ...r, total_picks: 0 }));

  const ids = rows.map((r) => r.id);
  const counts = new Map<string, number>();
  try {
    const { data } = await supabase.rpc("market_option_tallies", {
      _market_ids: ids,
    });
    for (const t of (data ?? []) as { market_id: string; cnt: number }[]) {
      counts.set(t.market_id, (counts.get(t.market_id) ?? 0) + Number(t.cnt));
    }
  } catch {
    /* ignore */
  }
  return rows.map((r) => ({ ...r, total_picks: counts.get(r.id) ?? 0 }));
}

export async function fetchAdminMarkets(): Promise<AdminMarket[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("markets")
    .select("*, market_options(*)")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return attachCounts(
    data as (Market & { market_options: MarketOption[] })[],
  );
}

export async function fetchAdminMarket(
  id: string,
): Promise<(Market & { market_options: MarketOption[] }) | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("markets")
    .select("*, market_options(*)")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return data as Market & { market_options: MarketOption[] };
}

export type SuggestionRow = MarketSuggestion & {
  profiles: { username: string | null } | null;
};

export async function fetchSuggestions(): Promise<SuggestionRow[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("market_suggestions")
    .select("*, profiles(username)")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as SuggestionRow[];
}

export type AdminStats = {
  total: number;
  open: number;
  resolved: number;
  draft: number;
  pendingSuggestions: number;
};

export async function fetchAdminStats(): Promise<AdminStats> {
  const supabase = createClient();
  const empty: AdminStats = {
    total: 0,
    open: 0,
    resolved: 0,
    draft: 0,
    pendingSuggestions: 0,
  };
  if (!supabase) return empty;

  const [markets, suggestions] = await Promise.all([
    supabase.from("markets").select("status"),
    supabase
      .from("market_suggestions")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
  ]);

  const rows = (markets.data ?? []) as { status: Market["status"] }[];
  return {
    total: rows.length,
    open: rows.filter((r) => r.status === "open").length,
    resolved: rows.filter((r) => r.status === "resolved").length,
    draft: rows.filter((r) => r.status === "draft").length,
    pendingSuggestions: suggestions.count ?? 0,
  };
}
