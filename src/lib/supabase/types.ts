/**
 * Hand-authored Database types matching supabase/migrations.
 * Keep in sync with the SQL schema (or regenerate with `supabase gen types`).
 */

export type MarketCategory =
  | "chapter"
  | "anime"
  | "rankings"
  | "characters"
  | "community";

export type MarketType = "free" | "token";

export type MarketStatus =
  | "draft"
  | "open"
  | "closed"
  | "resolved"
  | "cancelled";

export type PredictionStatus =
  | "active"
  | "locked"
  | "won"
  | "lost"
  | "cancelled";

export type UserRole = "user" | "admin";

export type TokenPositionStatus =
  | "pending"
  | "confirmed"
  | "claimable"
  | "claimed"
  | "refunded"
  | "failed";

export type SuggestionStatus = "pending" | "approved" | "rejected";

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  language: string;
  role: UserRole;
  wallet_address: string | null;
  token_status: string;
  fee_tier: string;
  xp: number;
  created_at: string;
  updated_at: string;
}

export interface Market {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: MarketCategory;
  market_type: MarketType;
  status: MarketStatus;
  closes_at: string;
  resolved_at: string | null;
  settlement_rule: string;
  settlement_source_url: string | null;
  settlement_note: string | null;
  platform_fee_bps: number;
  created_by: string | null;
  resolved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MarketOption {
  id: string;
  market_id: string;
  label: string;
  sort_order: number;
  is_winning_option: boolean;
  created_at: string;
}

export interface Prediction {
  id: string;
  user_id: string;
  market_id: string;
  option_id: string;
  status: PredictionStatus;
  is_correct: boolean | null;
  xp_awarded: number;
  created_at: string;
  updated_at: string;
}

export interface MarketSuggestion {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: MarketCategory;
  proposed_options: unknown;
  proposed_closes_at: string | null;
  status: SuggestionStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface Badge {
  id: string;
  key: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  awarded_at: string;
}

/** Convenience shapes for joined query results used across the UI. */
export type MarketWithOptions = Market & {
  market_options: MarketOption[];
};

export type OptionTally = {
  option_id: string;
  label: string;
  count: number;
  percentage: number; // 0-100, or 0 when no picks yet
};

export type MarketView = MarketWithOptions & {
  tallies: OptionTally[];
  total_picks: number;
  user_option_id: string | null; // the signed-in user's current pick, if any
};
