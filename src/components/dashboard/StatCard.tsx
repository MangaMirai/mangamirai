"use client";

import { motion } from "framer-motion";
import {
  IconSpark,
  IconTarget,
  IconCheck,
  IconTrophy,
  IconPulse,
} from "@/components/ui/Icons";

/** Named icons so server components can pass a string across the boundary
 * (React components can't be passed from server → client components). */
const ICONS = {
  spark: IconSpark,
  target: IconTarget,
  check: IconCheck,
  trophy: IconTrophy,
  pulse: IconPulse,
} as const;

export type StatIcon = keyof typeof ICONS;

export function StatCard({
  label,
  value,
  sub,
  icon,
  accent = false,
  index = 0,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: StatIcon;
  accent?: boolean;
  index?: number;
}) {
  const Icon = icon ? ICONS[icon] : null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className={`border p-5 ${
        accent
          ? "border-foreground bg-foreground text-background"
          : "border-foreground bg-card"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`text-[11px] font-semibold uppercase tracking-[0.15em] ${
            accent ? "text-background/60" : "text-muted-foreground/60"
          }`}
        >
          {label}
        </span>
        {Icon && (
          <Icon size={18} className={accent ? "text-gold" : "text-accent"} />
        )}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </div>
      {sub && (
        <div
          className={`mt-1 text-xs ${accent ? "text-background/60" : "text-muted-foreground/60"}`}
        >
          {sub}
        </div>
      )}
    </motion.div>
  );
}
