"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AuthDivider, AuthLink } from "./AuthShell";
import { IconGoogle, IconArrow } from "@/components/ui/Icons";
import { signInAction, signUpAction } from "@/lib/actions/auth";
import { useAuth } from "@/lib/supabase/provider";

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const { supabase, configured, refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState(false);

  const isSignup = mode === "signup";

  const redirectTarget = () => {
    if (typeof window === "undefined") return "/dashboard";
    const p = new URLSearchParams(window.location.search).get("redirect");
    return p && p.startsWith("/") ? p : "/dashboard";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!configured) {
      const msg = "Authentication isn't configured yet. Connect Supabase to enable sign in.";
      setError(msg);
      toast.error(msg);
      return;
    }
    setLoading(true);
    const res = isSignup
      ? await signUpAction({ email, password })
      : await signInAction({ email, password });

    if (res.error) {
      setError(res.error);
      toast.error(res.error);
      setLoading(false);
      return;
    }

    if (isSignup && res.needsConfirmation) {
      setConfirmSent(true);
      setLoading(false);
      return;
    }

    toast.success(isSignup ? "Account created." : "Welcome back.");
    await refresh();
    router.push(redirectTarget());
    router.refresh();
  };

  const googleSignIn = async () => {
    if (!configured || !supabase) {
      toast.error("Authentication isn't configured yet.");
      return;
    }
    const redirectTo = `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(
      redirectTarget(),
    )}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) toast.error(error.message);
  };

  if (confirmSent) {
    return (
      <div>
        <span className="eyebrow">
          <span className="h-px w-6 bg-accent" />
          Check your email
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Confirm your account
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground/80">
          We sent a confirmation link to{" "}
          <span className="font-medium text-foreground">{email}</span>. Open it
          to finish creating your MangaMirai account, then sign in.
        </p>
        <AuthLink href="/signin">
          <span className="mt-6 inline-flex items-center gap-1.5">
            Back to sign in <IconArrow size={14} />
          </span>
        </AuthLink>
      </div>
    );
  }

  return (
    <div>
      <span className="eyebrow">
        <span className="h-px w-6 bg-accent" />
        {isSignup ? "Create account" : "Welcome back"}
      </span>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">
        {isSignup ? "Join MangaMirai" : "Sign in to MangaMirai"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground/70">
        {isSignup
          ? "Start predicting what happens next in manga."
          : "Pick up your streak and track your Mirai Score."}
      </p>

      <div className="mt-7">
        <button
          type="button"
          onClick={googleSignIn}
          className="flex w-full items-center justify-center gap-2.5 border border-foreground py-2.5 text-sm font-medium transition-colors hover:bg-muted/60"
        >
          <IconGoogle size={17} /> Continue with Google
        </button>
      </div>

      <AuthDivider />

      <form onSubmit={submit} className="space-y-4">
        <Field
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />
        <Field
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={setPassword}
          autoComplete={isSignup ? "new-password" : "current-password"}
        />

        {error && (
          <p className="border border-accent/40 bg-accent/5 px-3 py-2 text-xs text-accent">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 border border-foreground bg-foreground py-3 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent disabled:opacity-60"
        >
          {loading ? (
            "One moment…"
          ) : (
            <>
              {isSignup ? "Create account" : "Sign in"} <IconArrow size={15} />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground/70">
        {isSignup ? (
          <>
            Already have an account? <AuthLink href="/signin">Sign in</AuthLink>
          </>
        ) : (
          <>
            New to MangaMirai? <AuthLink href="/signup">Create account</AuthLink>
          </>
        )}
      </p>

      {isSignup && (
        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground/50">
          By creating an account you agree to our Terms and spoiler-safe
          community policy.
        </p>
      )}
    </div>
  );
}

function Field({
  label,
  type,
  placeholder,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
        {label}
      </span>
      <input
        type={type}
        placeholder={placeholder}
        required
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-foreground bg-transparent px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/40 focus:border-accent"
      />
    </label>
  );
}
