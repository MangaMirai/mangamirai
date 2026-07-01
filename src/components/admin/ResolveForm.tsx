"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { resolveMarket } from "@/lib/actions/admin";
import type { Market, MarketOption } from "@/lib/supabase/types";

export function ResolveForm({
  market,
  options,
}: {
  market: Market;
  options: MarketOption[];
}) {
  const router = useRouter();
  const [winner, setWinner] = useState<string>("");
  const [sourceUrl, setSourceUrl] = useState(market.settlement_source_url ?? "");
  const [note, setNote] = useState(market.settlement_note ?? "");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!winner) {
      toast.error("Select the winning option.");
      return;
    }
    if (!confirm("Resolve this market? This grades predictions and awards XP.")) {
      return;
    }
    setSaving(true);
    const res = await resolveMarket({
      marketId: market.id,
      winningOptionId: winner,
      sourceUrl,
      note,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Market resolved. XP awarded.");
    router.push("/admin/markets");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="max-w-xl space-y-5">
      <div className="border border-foreground bg-card p-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
          Market
        </div>
        <div className="mt-1 text-sm font-semibold">{market.title}</div>
        <p className="mt-2 text-xs text-muted-foreground/70">
          <span className="font-semibold uppercase tracking-wider">
            Settlement:{" "}
          </span>
          {market.settlement_rule}
        </p>
      </div>

      <div>
        <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
          Winning option
        </span>
        <div className="space-y-2">
          {options.map((o) => (
            <label
              key={o.id}
              className={`flex cursor-pointer items-center gap-3 border px-3.5 py-2.5 text-sm ${
                winner === o.id ? "border-foreground bg-muted/40" : "border-foreground/30"
              }`}
            >
              <input
                type="radio"
                name="winner"
                value={o.id}
                checked={winner === o.id}
                onChange={() => setWinner(o.id)}
                className="accent-current"
              />
              {o.label}
            </label>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
          Settlement source URL (optional)
        </span>
        <input
          type="url"
          value={sourceUrl}
          placeholder="https://official-source…"
          onChange={(e) => setSourceUrl(e.target.value)}
          className="w-full border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
          Settlement note (optional)
        </span>
        <textarea
          value={note}
          rows={2}
          onChange={(e) => setNote(e.target.value)}
          className="w-full resize-y border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>

      <div className="flex justify-end gap-3 border-t border-border pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-foreground px-5 py-2.5 text-sm transition-colors hover:bg-muted/50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="border border-accent bg-accent px-5 py-2.5 text-sm font-medium text-background transition-colors hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "Resolving…" : "Confirm resolution"}
        </button>
      </div>
    </form>
  );
}
