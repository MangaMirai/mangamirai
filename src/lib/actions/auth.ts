"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const credsSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export type AuthResult = { error?: string; ok?: boolean; needsConfirmation?: boolean };

export async function signInAction(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const supabase = createClient();
  if (!supabase) return { error: "Authentication is not configured yet." };

  const parsed = credsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message };
  return { ok: true };
}

export async function signUpAction(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const supabase = createClient();
  if (!supabase) return { error: "Authentication is not configured yet." };

  const parsed = credsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const { data, error } = await supabase.auth.signUp(parsed.data);
  if (error) return { error: error.message };

  // No session returned → email confirmation is required by the project.
  const needsConfirmation = !data.session;
  return { ok: true, needsConfirmation };
}

export async function signOutAction() {
  const supabase = createClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}
