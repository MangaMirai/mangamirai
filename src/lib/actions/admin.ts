"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/auth";

export type AdminResult = { ok?: boolean; error?: string; id?: string };

const optionSchema = z.object({
  label: z.string().trim().min(1, "Option label required."),
});

const marketSchema = z.object({
  title: z.string().trim().min(3, "Title is required."),
  slug: z
    .string()
    .trim()
    .min(3, "Slug is required.")
    .regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers, and dashes only."),
  description: z.string().trim().optional().or(z.literal("")),
  category: z.enum(["chapter", "anime", "rankings", "characters", "community"]),
  market_type: z.enum(["free", "token"]),
  status: z.enum(["draft", "open"]),
  closes_at: z.string().min(1, "Closing date is required."),
  settlement_rule: z.string().trim().min(3, "Settlement rule is required."),
  platform_fee_bps: z.coerce.number().int().min(0).max(1000),
  options: z.array(optionSchema).min(2, "Add at least 2 options."),
});

export async function createMarket(input: unknown): Promise<AdminResult> {
  const supabase = createClient();
  if (!supabase) return { error: "Not connected." };
  if (!(await isAdmin())) return { error: "Not authorized." };

  const parsed = marketSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid market." };
  const d = parsed.data;

  if (d.status === "open" && new Date(d.closes_at).getTime() <= Date.now()) {
    return { error: "Open markets must close in the future." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: market, error } = await supabase
    .from("markets")
    .insert({
      title: d.title,
      slug: d.slug,
      description: d.description || null,
      category: d.category,
      market_type: d.market_type,
      status: d.status,
      closes_at: new Date(d.closes_at).toISOString(),
      settlement_rule: d.settlement_rule,
      platform_fee_bps: d.platform_fee_bps,
      created_by: user?.id ?? null,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { error: "That slug is already taken." };
    return { error: error.message };
  }

  const optionRows = d.options.map((o, i) => ({
    market_id: market.id,
    label: o.label,
    sort_order: i,
  }));
  const { error: optErr } = await supabase
    .from("market_options")
    .insert(optionRows);
  if (optErr) return { error: optErr.message };

  await supabase.from("audit_logs").insert({
    actor_id: user?.id ?? null,
    action: "create_market",
    entity_type: "market",
    entity_id: market.id,
  });

  revalidatePath("/admin/markets");
  revalidatePath("/dashboard/explore");
  return { ok: true, id: market.id };
}

const updateSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(3),
  description: z.string().trim().optional().or(z.literal("")),
  category: z.enum(["chapter", "anime", "rankings", "characters", "community"]),
  closes_at: z.string().min(1),
  settlement_rule: z.string().trim().min(3),
  platform_fee_bps: z.coerce.number().int().min(0).max(1000),
});

export async function updateMarket(input: unknown): Promise<AdminResult> {
  const supabase = createClient();
  if (!supabase) return { error: "Not connected." };
  if (!(await isAdmin())) return { error: "Not authorized." };

  const parsed = updateSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  const d = parsed.data;

  const { error } = await supabase
    .from("markets")
    .update({
      title: d.title,
      description: d.description || null,
      category: d.category,
      closes_at: new Date(d.closes_at).toISOString(),
      settlement_rule: d.settlement_rule,
      platform_fee_bps: d.platform_fee_bps,
    })
    .eq("id", d.id);
  if (error) return { error: error.message };

  revalidatePath("/admin/markets");
  revalidatePath(`/admin/markets/${d.id}/edit`);
  return { ok: true };
}

export async function setMarketStatus(
  id: string,
  status: "draft" | "open" | "closed",
): Promise<AdminResult> {
  const supabase = createClient();
  if (!supabase) return { error: "Not connected." };
  if (!(await isAdmin())) return { error: "Not authorized." };

  const { error } = await supabase
    .from("markets")
    .update({ status })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/markets");
  revalidatePath("/dashboard/explore");
  return { ok: true };
}

export async function cancelMarket(id: string): Promise<AdminResult> {
  const supabase = createClient();
  if (!supabase) return { error: "Not connected." };
  if (!(await isAdmin())) return { error: "Not authorized." };

  const { error } = await supabase.rpc("cancel_market", { _market_id: id });
  if (error) return { error: error.message };

  revalidatePath("/admin/markets");
  revalidatePath("/dashboard/explore");
  return { ok: true };
}

const resolveSchema = z.object({
  marketId: z.string().uuid(),
  winningOptionId: z.string().uuid(),
  sourceUrl: z.string().url().optional().or(z.literal("")),
  note: z.string().trim().optional().or(z.literal("")),
});

export async function resolveMarket(input: unknown): Promise<AdminResult> {
  const supabase = createClient();
  if (!supabase) return { error: "Not connected." };
  if (!(await isAdmin())) return { error: "Not authorized." };

  const parsed = resolveSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  const d = parsed.data;

  // Atomic resolution + XP award happens inside the SECURITY DEFINER function.
  const { error } = await supabase.rpc("resolve_market", {
    _market_id: d.marketId,
    _winning_option_id: d.winningOptionId,
    _source_url: d.sourceUrl || null,
    _note: d.note || null,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/markets");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/leaderboard");
  return { ok: true };
}

export async function reviewSuggestion(
  id: string,
  status: "approved" | "rejected",
  adminNote?: string,
): Promise<AdminResult> {
  const supabase = createClient();
  if (!supabase) return { error: "Not connected." };
  if (!(await isAdmin())) return { error: "Not authorized." };

  const { error } = await supabase
    .from("market_suggestions")
    .update({ status, admin_note: adminNote || null })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/suggestions");
  return { ok: true };
}
