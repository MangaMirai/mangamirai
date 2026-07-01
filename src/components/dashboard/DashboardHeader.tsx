"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { LangToggle, ThemeToggle } from "@/components/layout/Toggles";
import { IconSpark } from "@/components/ui/Icons";
import { useAuth } from "@/lib/supabase/provider";
import { signOutAction } from "@/lib/actions/auth";

const titles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/explore": "Explore Predictions",
  "/dashboard/picks": "My Picks",
  "/dashboard/pulse": "MangaPulse",
  "/dashboard/leaderboard": "Leaderboard",
  "/dashboard/profile": "Profile",
  "/dashboard/settings": "Settings",
  "/dashboard/suggest": "Suggest a Market",
};

export function DashboardHeader() {
  const pathname = usePathname();
  const { profile, user } = useAuth();
  const title = titles[pathname] ?? "Dashboard";

  const name =
    profile?.display_name ||
    profile?.username ||
    user?.email?.split("@")[0] ||
    "Reader";
  const initial = name.charAt(0).toUpperCase();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-foreground bg-background/85 px-5 backdrop-blur-md sm:px-8">
      <h1 className="text-lg font-semibold tracking-tight">{title}</h1>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-1.5 border border-foreground px-2.5 py-1 text-xs font-semibold sm:flex">
          <IconSpark size={14} className="text-accent" />
          <span className="tabular-nums">{profile?.xp ?? 0}</span>
          <span className="text-muted-foreground/60">XP</span>
        </div>
        <LangToggle />
        <ThemeToggle />

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2.5 border border-foreground py-1 pl-1 pr-3 transition-colors hover:bg-muted/50"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <span className="flex h-7 w-7 items-center justify-center bg-foreground text-xs font-semibold text-background">
              {initial}
            </span>
            <span className="hidden max-w-[8rem] truncate text-sm font-medium sm:block">
              {name}
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 border border-foreground bg-card shadow-[4px_4px_0_0_rgb(var(--foreground))]">
              <div className="border-b border-border px-4 py-3">
                <div className="truncate text-sm font-medium">{name}</div>
                {user?.email && (
                  <div className="truncate text-xs text-muted-foreground/60">
                    {user.email}
                  </div>
                )}
              </div>
              <Link
                href="/dashboard/profile"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 text-sm transition-colors hover:bg-muted/50"
              >
                Profile
              </Link>
              <Link
                href="/dashboard/settings"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 text-sm transition-colors hover:bg-muted/50"
              >
                Settings
              </Link>
              <form
                action={async () => {
                  toast.success("Signed out.");
                  await signOutAction();
                }}
              >
                <button
                  type="submit"
                  className="block w-full border-t border-border px-4 py-2.5 text-left text-sm text-accent transition-colors hover:bg-muted/50"
                >
                  Sign out
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
