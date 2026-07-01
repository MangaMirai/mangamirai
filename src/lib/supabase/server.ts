import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import {
  SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_URL,
  hasServiceRole,
  isSupabaseConfigured,
} from "@/lib/env";

/**
 * Server Supabase client bound to the request cookies (RLS-aware, runs as the
 * signed-in user). Returns null when Supabase is not configured.
 */
export function createClient() {
  if (!isSupabaseConfigured) return null;
  const cookieStore = cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component — safe to ignore; middleware
          // refreshes the session cookie on navigation.
        }
      },
    },
  });
}

/**
 * Service-role client. SERVER ONLY. Bypasses RLS — use exclusively inside
 * trusted server actions that have already authorized the caller (e.g. admin
 * market resolution, verified token-position confirmation). Returns null if
 * the service role key is not set.
 */
export function createAdminClient() {
  if (!isSupabaseConfigured || !hasServiceRole) return null;
  return createSupabaseClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
