import Link from "next/link";
import { fetchPulse, CATEGORY_LABELS } from "@/lib/queries";
import type { MarketView } from "@/lib/supabase/types";
import { formatCloses, formatDate } from "@/lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconBook, IconBolt, IconTrend, IconPulse } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export default async function PulsePage() {
  const pulse = await fetchPulse();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-foreground bg-foreground px-6 py-5 text-background">
        <div>
          <p className="font-jp text-sm text-gold">マンガパルス</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">
            A Daily Signal for Manga Fans
          </h2>
          <p className="mt-1 text-sm text-background/70">
            Live platform activity — markets moving, closing, and resolving.
          </p>
        </div>
      </div>

      {!pulse.hasAny ? (
        <EmptyState
          jp="準備中"
          title="MangaPulse will activate once markets and predictions start moving."
          description="As markets open and readers make picks, the daily signal fills in here — no invented trends."
          ctaLabel="Explore markets"
          ctaHref="/dashboard/explore"
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Closing Soon" jp="締切間近" icon={IconBook}>
            <MarketList
              items={pulse.closingSoon}
              meta={(m) => formatCloses(m.closes_at)}
              empty="No markets closing in the next 48 hours."
            />
          </Panel>

          <Panel title="Most Predicted" jp="予測ヒート" icon={IconBolt}>
            <HeatList items={pulse.mostPredicted} />
          </Panel>

          <Panel title="Recently Added" jp="新着" icon={IconTrend}>
            <MarketList
              items={pulse.recentlyAdded}
              meta={(m) =>
                `${CATEGORY_LABELS[m.category]} · ${formatCloses(m.closes_at)}`
              }
              empty="No new markets yet."
            />
          </Panel>

          <Panel title="Recently Resolved" jp="確定済み" icon={IconPulse}>
            <MarketList
              items={pulse.recentlyResolved}
              meta={(m) =>
                m.resolved_at ? `Resolved ${formatDate(m.resolved_at)}` : "Resolved"
              }
              empty="No resolved markets yet."
            />
          </Panel>
        </div>
      )}
    </div>
  );
}

function Panel({
  title,
  jp,
  icon: Icon,
  children,
}: {
  title: string;
  jp: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col border border-foreground bg-card">
      <div className="flex items-center justify-between border-b border-foreground px-5 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <Icon size={17} className="text-accent" />
          {title}
        </span>
        <span className="font-jp text-xs text-muted-foreground/50">{jp}</span>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function MarketList({
  items,
  meta,
  empty,
}: {
  items: MarketView[];
  meta: (m: MarketView) => string;
  empty: string;
}) {
  if (items.length === 0) {
    return <p className="px-5 py-6 text-sm text-muted-foreground/60">{empty}</p>;
  }
  return (
    <div className="divide-y divide-border">
      {items.map((m) => (
        <Link
          key={m.id}
          href="/dashboard/explore"
          className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-muted/40"
        >
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{m.title}</div>
            <div className="text-[11px] text-muted-foreground/60">{meta(m)}</div>
          </div>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground/60">
            {m.total_picks > 0 ? `${m.total_picks} picks` : "—"}
          </span>
        </Link>
      ))}
    </div>
  );
}

function HeatList({ items }: { items: MarketView[] }) {
  if (items.length === 0) {
    return (
      <p className="px-5 py-6 text-sm text-muted-foreground/60">
        No picks yet. Prediction heat appears as readers make calls.
      </p>
    );
  }
  const max = Math.max(...items.map((m) => m.total_picks), 1);
  return (
    <div className="divide-y divide-border">
      {items.map((m) => (
        <div key={m.id} className="px-5 py-3.5">
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm leading-snug">{m.title}</span>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground/60">
              {m.total_picks}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden bg-muted">
            <div
              className="h-full bg-foreground"
              style={{ width: `${Math.round((m.total_picks / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
