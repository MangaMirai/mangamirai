"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MarketCard } from "@/components/cards/MarketCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { MarketView } from "@/lib/supabase/types";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "chapter", label: "Chapter" },
  { key: "anime", label: "Anime" },
  { key: "rankings", label: "Rankings" },
  { key: "characters", label: "Characters" },
  { key: "community", label: "Community" },
  { key: "closing_soon", label: "Closing Soon" },
] as const;

const CLOSING_SOON_MS = 48 * 3600 * 1000;

export function ExploreClient({ markets }: { markets: MarketView[] }) {
  const [filter, setFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return markets;
    if (filter === "closing_soon") {
      const now = Date.now();
      return markets.filter(
        (m) =>
          m.status === "open" &&
          new Date(m.closes_at).getTime() - now <= CLOSING_SOON_MS &&
          new Date(m.closes_at).getTime() >= now,
      );
    }
    return markets.filter((m) => m.category === filter);
  }, [filter, markets]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-y border-foreground py-4">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`border px-3.5 py-1.5 text-sm transition-colors ${
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-foreground/25 text-muted-foreground hover:border-foreground"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          jp="マーケット準備中"
          title="No markets in this view yet"
          description="Open markets appear here as soon as an admin publishes them. Check back soon."
        />
      ) : (
        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((m) => (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
              >
                <MarketCard market={m} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
