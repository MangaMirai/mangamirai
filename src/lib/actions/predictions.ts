"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  marketId: z.string().uuid(),
  optionId: z.string().uuid(),
});

export type PredictionResult = { ok?: boolean; error?: string };

/**
 * Create or change the signed-in user's pick for a market. Enforced by RLS
 * (own row, market must be open). Grading/XP happen only at resolution.
 */
export async function submitPrediction(input: {
  marketId: string;
  optionId: string;
}): Promise<PredictionResult> {
  const supabase = createClient();
  if (!supabase) return { error: "The platform isn't connected yet." };

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: "Invalid prediction." };
  const { marketId, optionId } = parsed.data;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in to make a prediction." };

  // Market must be open.
  const { data: market } = await supabase
    .from("markets")
    .select("id, status, closes_at")
    .eq("id", marketId)
    .maybeSingle();
  if (!market) return { error: "Market not found." };
  if (market.status !== "open") {
    return { error: "This market is closed for predictions." };
  }
  // Enforce the deadline immediately, regardless of when the close-cron runs.
  if (new Date(market.closes_at).getTime() <= Date.now()) {
    return { error: "This market has closed for predictions." };
  }

  // Option must belong to the market.
  const { data: option } = await supabase
    .from("market_options")
    .select("id")
    .eq("id", optionId)
    .eq("market_id", marketId)
    .maybeSingle();
  if (!option) return { error: "Invalid option for this market." };

  // Existing pick? update it; otherwise insert.
  const { data: existing } = await supabase
    .from("predictions")
    .select("id, option_id")
    .eq("user_id", user.id)
    .eq("market_id", marketId)
    .maybeSingle();

  if (existing) {
    if (existing.option_id === optionId) return { ok: true };
    const { error } = await supabase
      .from("predictions")
      .update({ option_id: optionId })
      .eq("id", existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("predictions").insert({
      user_id: user.id,
      market_id: marketId,
      option_id: optionId,
    });
    if (error) return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/explore");
  revalidatePath("/dashboard/picks");
  return { ok: true };
}
