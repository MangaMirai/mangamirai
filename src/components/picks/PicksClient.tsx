"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import type { MyPick } from "@/lib/queries";
import { CATEGORY_LABELS } from "@/lib/categories";
import { formatCloses, formatDate } from "@/lib/format";
import { EmptyState } from "@/components/ui/EmptyState";

type TabKey = "active" | "locked" | "resolved" | "cancelled";

const TABS: { key: TabKey; label: string }[] = [
  { key: "active", label: "Active" },
  { key: "locked", label: "Locked" },
  { key: "resolved", label: "Resolved" },
  { key: "cancelled", label: "Cancelled" },
];

function bucket(p: MyPick): TabKey {
  if (p.status === "won" || p.status === "lost") return "resolved";
  if (p.status === "cancelled") return "cancelled";
  if (p.status === "locked") return "locked";
  return "active";
}

export function PicksClient({ picks }: { picks: MyPick[] }) {
  const [tab, setTab] = useState<TabKey>("active");

  const counts = useMemo(() => {
    const c: Record<TabKey, number> = {
      active: 0,
      locked: 0,
      resolved: 0,
      cancelled: 0,
    };
    picks.forEach((p) => (c[bucket(p)] += 1));
    return c;
  }, [picks]);

  const list = picks.filter((p) => bucket(p) === tab);

  if (picks.length === 0) {
    return (
      <EmptyState
        jp="予測なし"
        title="You have not made any predictions yet."
        description="Pick an outcome on any open market and it will appear here."
        ctaLabel="Explore markets"
        ctaHref="/dashboard/explore"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap border border-foreground">
        {TABS.map((t, i) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-5 py-2 text-sm font-medium transition-colors ${
              i > 0 ? "border-l border-foreground" : ""
            } ${
              tab === t.key
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-muted/50"
            }`}
          >
            {t.label} ({counts[t.key]})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState title={`No ${tab} predictions.`} />
      ) : (
        <div className="space-y-4">
          {list.map((p, i) => (
            <PickRow key={p.id} pick={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function PickRow({ pick, index }: { pick: MyPick; index: number }) {
  const resolved = pick.status === "won" || pick.status === "lost";
  const statusStyle =
    pick.status === "won"
      ? "border-foreground bg-foreground text-background"
      : pick.status === "lost"
        ? "border-accent text-accent"
        : pick.status === "cancelled"
          ? "border-foreground/30 text-muted-foreground"
          : "border-foreground/30 text-muted-foreground";
  const statusLabel =
    pick.status === "won"
      ? "Won"
      : pick.status === "lost"
        ? "Lost"
        : pick.status === "cancelled"
          ? "Cancelled"
          : pick.status === "locked"
            ? "Locked"
            : "Active";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="border border-foreground bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-foreground px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
              {pick.category ? CATEGORY_LABELS[pick.category] : "—"}
            </span>
            <span
              className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusStyle}`}
            >
              {statusLabel}
            </span>
          </div>
          <h3 className="mt-2 text-[15px] font-medium leading-snug">
            {pick.title}
          </h3>
        </div>
        {pick.xp_awarded > 0 && (
          <span className="text-sm font-semibold text-gold tabular-nums">
            +{pick.xp_awarded} XP
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="flex justify-between">
          <span className="text-muted-foreground/60">Your pick</span>
          <span className="font-medium">{pick.chosen_label ?? "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground/60">Current share</span>
          <span className="tabular-nums">
            {pick.total_picks > 0 ? `${pick.chosen_percentage}%` : "No picks yet"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground/60">
            {resolved ? "Resolved" : "Closes"}
          </span>
          <span className="tabular-nums">
            {resolved
              ? formatDate(pick.resolved_at)
              : pick.closes_at
                ? formatCloses(pick.closes_at)
                : "—"}
          </span>
        </div>
        {resolved && (
          <div className="flex justify-between">
            <span className="text-muted-foreground/60">Result</span>
            <span className="font-medium">
              {pick.winning_label ? `Winner: ${pick.winning_label}` : "—"}
            </span>
          </div>
        )}
      </div>

      {resolved && (pick.settlement_note || pick.settlement_source_url) && (
        <p className="mt-4 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground/60">
          {pick.settlement_note}
          {pick.settlement_source_url && (
            <>
              {pick.settlement_note ? " · " : ""}
              <Link
                href={pick.settlement_source_url}
                target="_blank"
                className="underline underline-offset-2 hover:text-accent"
              >
                Settlement source
              </Link>
            </>
          )}
        </p>
      )}
    </motion.div>
  );
}
