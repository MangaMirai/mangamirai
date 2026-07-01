"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok?: boolean; error?: string };

const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters.")
    .max(24)
    .regex(/^[a-z0-9_]+$/i, "Use letters, numbers, and underscores only.")
    .optional()
    .or(z.literal("")),
  display_name: z.string().trim().max(48).optional().or(z.literal("")),
  avatar_url: z.string().trim().url("Enter a valid URL.").optional().or(z.literal("")),
  language: z.enum(["en", "jp"]).optional(),
});

export async function updateProfile(input: {
  username?: string;
  display_name?: string;
  avatar_url?: string;
  language?: "en" | "jp";
}): Promise<ActionResult> {
  const supabase = createClient();
  if (!supabase) return { error: "The platform isn't connected yet." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const patch: Record<string, string | null> = {};
  if (parsed.data.username !== undefined)
    patch.username = parsed.data.username || null;
  if (parsed.data.display_name !== undefined)
    patch.display_name = parsed.data.display_name || null;
  if (parsed.data.avatar_url !== undefined)
    patch.avatar_url = parsed.data.avatar_url || null;
  if (parsed.data.language) patch.language = parsed.data.language;

  const { error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { error: "That username is taken." };
    return { error: error.message };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

const walletSchema = z
  .string()
  .trim()
  .regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/, "Invalid Solana address.");

/** Save a connected wallet address. Marks the wallet as linked, but never
 * asserts token-holder status (that requires on-chain verification). */
export async function saveWalletAddress(address: string): Promise<ActionResult> {
  const supabase = createClient();
  if (!supabase) return { error: "The platform isn't connected yet." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const parsed = walletSchema.safeParse(address);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { error } = await supabase
    .from("profiles")
    .update({ wallet_address: parsed.data, token_status: "connected" })
    .eq("id", user.id);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

export async function disconnectWallet(): Promise<ActionResult> {
  const supabase = createClient();
  if (!supabase) return { error: "The platform isn't connected yet." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in." };

  const { error } = await supabase
    .from("profiles")
    .update({ wallet_address: null, token_status: "not_connected" })
    .eq("id", user.id);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/settings");
  return { ok: true };
}
