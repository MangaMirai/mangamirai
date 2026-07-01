"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/supabase/provider";
import { updateProfile } from "@/lib/actions/profile";
import { WalletConnect } from "@/components/wallet/WalletConnect";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-foreground bg-card">
      <div className="border-b border-foreground px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground/60">
        {title}
      </div>
      {children}
    </div>
  );
}

function Row({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4 last:border-b-0">
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-muted-foreground/60">{desc}</div>
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const { profile, user, refresh, configured } = useAuth();

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setUsername(profile?.username ?? "");
    setDisplayName(profile?.display_name ?? "");
  }, [profile]);

  const saveAccount = async () => {
    if (!configured) {
      toast.error("Connect Supabase to save changes.");
      return;
    }
    setSaving(true);
    const res = await updateProfile({ username, display_name: displayName });
    setSaving(false);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Saved.");
      await refresh();
    }
  };

  const setLanguage = async (l: "en" | "jp") => {
    setLang(l);
    if (configured && user) await updateProfile({ language: l });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="font-jp text-sm text-accent">設定</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">Settings</h2>
        <p className="mt-1 text-sm text-muted-foreground/70">
          Manage your account, preferences, and wallet.
        </p>
      </div>

      <Section title="Account">
        <Row title="Username" desc="Shown on the leaderboard and your profile">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="ronin_reads"
            className="border border-foreground bg-transparent px-3 py-1.5 text-sm outline-none focus:border-accent"
          />
        </Row>
        <Row title="Display name" desc="Optional friendly name">
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Aoi"
            className="border border-foreground bg-transparent px-3 py-1.5 text-sm outline-none focus:border-accent"
          />
        </Row>
        <Row title="Email" desc="Used for sign in">
          <span className="text-sm text-muted-foreground/70">
            {user?.email ?? "—"}
          </span>
        </Row>
        <div className="flex justify-end px-5 py-4">
          <button
            onClick={saveAccount}
            disabled={saving}
            className="border border-foreground bg-foreground px-5 py-2 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save account"}
          </button>
        </div>
      </Section>

      <Section title="Preferences">
        <Row title="Language" desc="Interface language">
          <div className="inline-flex border border-foreground text-sm">
            <button
              onClick={() => setLanguage("en")}
              className={`px-4 py-1.5 ${lang === "en" ? "bg-foreground text-background" : "text-muted-foreground"}`}
            >
              English
            </button>
            <button
              onClick={() => setLanguage("jp")}
              className={`border-l border-foreground px-4 py-1.5 font-jp ${
                lang === "jp" ? "bg-foreground text-background" : "text-muted-foreground"
              }`}
            >
              日本語
            </button>
          </div>
        </Row>
        <Row title="Theme" desc="Paper white or ink dark">
          <div className="inline-flex border border-foreground text-sm">
            <button
              onClick={() => theme === "dark" && toggle()}
              className={`px-4 py-1.5 ${theme === "light" ? "bg-foreground text-background" : "text-muted-foreground"}`}
            >
              Paper
            </button>
            <button
              onClick={() => theme === "light" && toggle()}
              className={`border-l border-foreground px-4 py-1.5 ${
                theme === "dark" ? "bg-foreground text-background" : "text-muted-foreground"
              }`}
            >
              Ink
            </button>
          </div>
        </Row>
      </Section>

      <WalletConnect />
    </div>
  );
}
