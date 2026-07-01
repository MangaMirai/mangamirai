"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  title: z.string().trim().min(3, "Title is required.").max(140),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  category: z.enum(["chapter", "anime", "rankings", "characters", "community"]),
  options: z
    .array(z.string().trim().min(1))
    .min(2, "Add at least 2 options."),
  proposed_closes_at: z.string().optional().or(z.literal("")),
});

export type SuggestionResult = { ok?: boolean; error?: string };

export async function submitSuggestion(input: {
  title: string;
  description?: string;
  category: string;
  options: string[];
  proposed_closes_at?: string;
}): Promise<SuggestionResult> {
  const supabase = createClient();
  if (!supabase) return { error: "The platform isn't connected yet." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in to suggest a market." };

  const parsed = schema.safeParse({
    ...input,
    options: (input.options ?? []).map((o) => o.trim()).filter(Boolean),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid suggestion." };
  }
  const d = parsed.data;

  const { error } = await supabase.from("market_suggestions").insert({
    user_id: user.id,
    title: d.title,
    description: d.description || null,
    category: d.category,
    proposed_options: d.options.map((label) => ({ label })),
    proposed_closes_at: d.proposed_closes_at
      ? new Date(d.proposed_closes_at).toISOString()
      : null,
    status: "pending",
  });
  if (error) return { error: error.message };

  revalidatePath("/dashboard/suggest");
  return { ok: true };
}
