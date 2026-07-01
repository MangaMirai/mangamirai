/**
 * Centralized environment access.
 *
 * The app is designed to run BEFORE a Supabase project is connected: when the
 * env vars are absent, `isSupabaseConfigured` is false and the data layer
 * returns empty results so the UI renders clean empty states instead of
 * crashing or showing fake data.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

/** Accept the new publishable-key name or the legacy anon-key name. */
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

/** True only when both public Supabase values are present. */
export const isSupabaseConfigured =
  SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;

/** Server-only. Never import this into a client component. */
export const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const hasServiceRole = SUPABASE_SERVICE_ROLE_KEY.length > 0;

// ── Solana ──────────────────────────────────────────────
export const SOLANA_CLUSTER = (process.env.NEXT_PUBLIC_SOLANA_CLUSTER ??
  "devnet") as "devnet" | "mainnet-beta" | "testnet";

export const SOLANA_RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? "";
