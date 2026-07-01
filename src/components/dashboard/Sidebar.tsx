"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/supabase/provider";
import {
  IconGrid,
  IconCompass,
  IconTarget,
  IconPulse,
  IconTrophy,
  IconUser,
  IconSettings,
  IconLock,
} from "@/components/ui/Icons";

const items = [
  { href: "/dashboard", key: "dash.overview", icon: IconGrid, exact: true },
  { href: "/dashboard/explore", key: "dash.explore", icon: IconCompass },
  { href: "/dashboard/picks", key: "dash.picks", icon: IconTarget },
  { href: "/dashboard/pulse", key: "dash.pulse", icon: IconPulse },
  { href: "/dashboard/leaderboard", key: "dash.leaderboard", icon: IconTrophy },
  { href: "/dashboard/profile", key: "dash.profile", icon: IconUser },
  { href: "/dashboard/settings", key: "dash.settings", icon: IconSettings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { t } = useI18n();
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-foreground bg-background lg:flex">
      <div className="flex h-16 items-center border-b border-foreground px-5">
        <Logo href="/dashboard" />
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 border px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-transparent text-muted-foreground hover:border-foreground/20 hover:bg-muted/50"
              }`}
            >
              <item.icon size={18} />
              <span>{t(item.key)}</span>
              {active && <span className="ml-auto h-1.5 w-1.5 bg-accent" />}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/admin"
            className={`group flex items-center gap-3 border px-3 py-2.5 text-sm transition-colors ${
              pathname.startsWith("/admin")
                ? "border-foreground bg-foreground text-background"
                : "border-transparent text-accent hover:border-foreground/20 hover:bg-muted/50"
            }`}
          >
            <IconLock size={18} />
            <span>Admin</span>
          </Link>
        )}
      </nav>

      <div className="border-t border-foreground p-4">
        <div className="border border-foreground bg-muted/50 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
              Platform fee
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Standard
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground/70">
            A small fee applies to eligible resolved markets. No subscription.
          </p>
          <Link
            href="/dashboard/explore"
            className="mt-2 inline-block text-xs font-medium underline underline-offset-2"
          >
            Suggest a market
          </Link>
        </div>
      </div>
    </aside>
  );
}
