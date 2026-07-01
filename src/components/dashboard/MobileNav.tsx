"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconGrid,
  IconCompass,
  IconTarget,
  IconPulse,
  IconTrophy,
} from "@/components/ui/Icons";

const items = [
  { href: "/dashboard", label: "Overview", icon: IconGrid, exact: true },
  { href: "/dashboard/explore", label: "Explore", icon: IconCompass },
  { href: "/dashboard/picks", label: "Picks", icon: IconTarget },
  { href: "/dashboard/pulse", label: "Pulse", icon: IconPulse },
  { href: "/dashboard/leaderboard", label: "Ranks", icon: IconTrophy },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-40 grid grid-cols-5 border-t border-foreground bg-background/95 backdrop-blur-md lg:hidden">
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 py-2.5 text-[10px] ${
              active ? "text-accent" : "text-muted-foreground/70"
            }`}
          >
            <item.icon size={20} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
