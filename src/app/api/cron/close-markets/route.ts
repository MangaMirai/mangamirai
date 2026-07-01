import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Closes markets whose `closes_at` has passed (open → closed, active → locked).
 * Triggered by Vercel Cron every 10 minutes. Protected by CRON_SECRET, which
 * Vercel sends as an Authorization: Bearer header when the env var is set.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "service role not configured" },
      { status: 503 },
    );
  }

  const { data, error } = await supabase.rpc("close_due_markets");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, closed: data ?? 0 });
}
