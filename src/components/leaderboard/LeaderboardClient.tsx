"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { LeaderboardRow } from "@/lib/queries";

type SortKey = "correct" | "accuracy" | "xp";

function displayName(r: LeaderboardRow) {
  return r.display_name || r.username || "Reader";
}

export function LeaderboardClient({ rows }: { rows: LeaderboardRow[] }) {
  const [sort, setSort] = useState<SortKey>("correct");

  const sorted = [...rows].sort((a, b) => {
    if (sort === "accuracy") return b.accuracy - a.accuracy || b.correct - a.correct;
    if (sort === "xp") return b.xp - a.xp;
    return b.correct - a.correct || b.accuracy - a.accuracy;
  });
  const podium = sorted.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <div className="inline-flex border border-foreground text-sm">
          {(["correct", "accuracy", "xp"] as SortKey[]).map((k, i) => (
            <button
              key={k}
              onClick={() => setSort(k)}
              className={`px-4 py-2 capitalize transition-colors ${
                i > 0 ? "border-l border-foreground" : ""
              } ${
                sort === k
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted/50"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* podium */}
      {podium.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          {podium.map((u, i) => (
            <motion.div
              key={u.user_id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={`flex flex-col items-center border p-6 text-center ${
                i === 0
                  ? "border-foreground bg-foreground text-background sm:order-2 sm:-mt-3"
                  : "border-foreground bg-card sm:order-1"
              } ${i === 2 ? "sm:order-3" : ""}`}
            >
              <span
                className={`font-jp text-3xl ${i === 0 ? "text-gold" : "text-muted-foreground/30"}`}
              >
                {i + 1}
              </span>
              <div
                className={`mt-2 flex h-12 w-12 items-center justify-center text-lg font-semibold ${
                  i === 0 ? "bg-background text-foreground" : "bg-foreground text-background"
                }`}
              >
                {displayName(u).charAt(0).toUpperCase()}
              </div>
              <div className="mt-3 text-sm font-semibold">{displayName(u)}</div>
              <div
                className={`text-xs ${i === 0 ? "text-background/60" : "text-muted-foreground/60"}`}
              >
                {u.correct} correct
              </div>
              <div className="mt-3 text-2xl font-semibold tabular-nums">
                {sort === "xp"
                  ? u.xp.toLocaleString()
                  : sort === "accuracy"
                    ? `${u.accuracy}%`
                    : u.correct}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* table */}
      <div className="overflow-hidden border border-foreground bg-card">
        <div className="hidden grid-cols-[48px_1fr_90px_90px_80px] gap-4 border-b border-foreground px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60 sm:grid">
          <span>Rank</span>
          <span>User</span>
          <span className="text-right">Resolved</span>
          <span className="text-right">Accuracy</span>
          <span className="text-right">XP</span>
        </div>
        {sorted.map((u, i) => (
          <div
            key={u.user_id}
            className="grid grid-cols-[40px_1fr_auto] items-center gap-4 border-b border-border px-5 py-3.5 last:border-b-0 sm:grid-cols-[48px_1fr_90px_90px_80px]"
          >
            <span className="text-sm font-semibold tabular-nums text-muted-foreground/50">
              {i + 1}
            </span>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center bg-foreground text-xs font-semibold text-background">
                {displayName(u).charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">
                  {displayName(u)}
                </div>
                <div className="text-[11px] text-muted-foreground/60">
                  {u.correct} of {u.total_resolved} correct
                </div>
              </div>
            </div>
            <span className="hidden text-right text-sm tabular-nums sm:block">
              {u.total_resolved}
            </span>
            <span className="hidden text-right text-sm tabular-nums sm:block">
              {u.accuracy}%
            </span>
            <span className="text-right text-sm font-medium tabular-nums">
              {u.xp.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
