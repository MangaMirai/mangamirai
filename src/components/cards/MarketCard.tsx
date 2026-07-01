"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import type { MarketView } from "@/lib/supabase/types";
import { CATEGORY_LABELS } from "@/lib/categories";
import { formatCloses } from "@/lib/format";
import { IconArrow, IconCheck } from "@/components/ui/Icons";
import { useAuth } from "@/lib/supabase/provider";
import { submitPrediction } from "@/lib/actions/predictions";

const STATUS_LABEL: Record<string, string> = {
  open: "Open",
  closed: "Closed",
  resolved: "Resolved",
  cancelled: "Cancelled",
  draft: "Draft",
};

export function MarketCard({ market }: { market: MarketView }) {
  const { user, configured } = useAuth();
  const isOpen = market.status === "open";
  const [choice, setChoice] = useState<string | null>(market.user_option_id);
  const [saving, setSaving] = useState(false);
  const [savedOption, setSavedOption] = useState<string | null>(
    market.user_option_id,
  );

  const winningId =
    market.market_options.find((o) => o.is_winning_option)?.id ?? null;
  const noPicks = market.total_picks === 0;

  const submit = async () => {
    if (!choice) return;
    if (!configured || !user) return;
    setSaving(true);
    const res = await submitPrediction({
      marketId: market.id,
      optionId: choice,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setSavedOption(choice);
    toast.success("Prediction saved.");
  };

  const changed = choice !== null && choice !== savedOption;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative flex h-full flex-col border border-foreground bg-card p-6 shadow-[3px_3px_0_0_rgb(var(--foreground))] transition-shadow hover:shadow-[6px_6px_0_0_rgb(var(--accent))]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 border border-foreground px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em]">
          {CATEGORY_LABELS[market.category]}
        </span>
        <span
          className={`text-[10px] font-bold uppercase tracking-[0.15em] ${
            isOpen ? "text-muted-foreground/60" : "text-accent"
          }`}
        >
          {STATUS_LABEL[market.status] ?? market.status}
        </span>
      </div>

      <h3 className="text-lg font-semibold leading-snug tracking-tight">
        {market.title}
      </h3>
      {market.description && (
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground/75">
          {market.description}
        </p>
      )}

      <div className="mt-5 space-y-2.5">
        {market.tallies.map((opt) => {
          const active = choice === opt.option_id;
          const isWinner = winningId === opt.option_id;
          return (
            <button
              key={opt.option_id}
              onClick={() => isOpen && setChoice(opt.option_id)}
              disabled={!isOpen}
              className={`relative w-full overflow-hidden border px-3.5 py-2.5 text-left text-sm transition-colors disabled:cursor-default ${
                active
                  ? "border-foreground"
                  : isWinner
                    ? "border-accent"
                    : "border-foreground/25"
              } ${isOpen && !active ? "hover:border-foreground" : ""}`}
            >
              <motion.div
                className={`absolute inset-y-0 left-0 ${active ? "bg-foreground" : "bg-muted"}`}
                initial={{ width: 0 }}
                animate={{ width: `${opt.percentage}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
              <span
                className={`relative flex items-center justify-between font-medium ${
                  active ? "text-background" : "text-foreground"
                }`}
              >
                <span className="flex items-center gap-2">
                  {savedOption === opt.option_id && <IconCheck size={14} />}
                  {opt.label}
                  {isWinner && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                      Winner
                    </span>
                  )}
                </span>
                <span className="tabular-nums">
                  {noPicks ? "—" : `${opt.percentage}%`}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-1.5 text-xs text-muted-foreground/70">
        <div className="flex items-center justify-between">
          <span>Community</span>
          <span className="font-medium text-foreground">
            {noPicks ? "No picks yet" : `${market.total_picks} picks`}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>{isOpen ? "Closes" : "Closed"}</span>
          <span className="font-medium text-foreground">
            {formatCloses(market.closes_at)}
          </span>
        </div>
      </div>

      <p className="mt-3 flex-1 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground/60">
        <span className="font-semibold uppercase tracking-wider text-muted-foreground">
          Settlement:{" "}
        </span>
        {market.settlement_rule}
      </p>

      {/* action */}
      {!isOpen ? (
        <div className="mt-5 border-2 border-foreground/20 py-3 text-center text-sm font-semibold text-muted-foreground/60">
          {market.status === "resolved" ? "Market resolved" : "Predictions closed"}
        </div>
      ) : !user ? (
        <Link
          href="/signin?redirect=/dashboard/explore"
          className="mt-5 flex w-full items-center justify-center gap-2 border-2 border-foreground py-3 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background"
        >
          Sign in to predict <IconArrow size={15} />
        </Link>
      ) : (
        <button
          onClick={submit}
          disabled={!changed || saving}
          className={`mt-5 flex w-full items-center justify-center gap-2 border-2 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${
            changed
              ? "border-foreground bg-foreground text-background hover:bg-accent hover:border-accent"
              : "border-foreground/40 text-muted-foreground/70"
          }`}
        >
          {saving ? (
            "Saving…"
          ) : savedOption ? (
            changed ? (
              <>
                Update pick <IconArrow size={15} />
              </>
            ) : (
              <>
                <IconCheck size={15} /> Pick submitted
              </>
            )
          ) : (
            <>
              Predict <IconArrow size={15} />
            </>
          )}
        </button>
      )}
    </motion.div>
  );
}
