import Link from "next/link";
import { fetchAdminMarkets } from "@/lib/admin-queries";
import { CATEGORY_LABELS } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { MarketRowActions } from "@/components/admin/MarketRowActions";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconArrow } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  open: "border-foreground bg-foreground text-background",
  draft: "border-foreground/40 text-muted-foreground",
  closed: "border-foreground text-foreground",
  resolved: "border-accent text-accent",
  cancelled: "border-foreground/30 text-muted-foreground/60",
};

export default async function AdminMarketsPage() {
  const markets = await fetchAdminMarkets();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Markets</h2>
          <p className="mt-1 text-sm text-muted-foreground/70">
            {markets.length} market{markets.length === 1 ? "" : "s"}
          </p>
        </div>
        <Link
          href="/admin/markets/new"
          className="inline-flex items-center gap-2 border border-foreground bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent"
        >
          New market <IconArrow size={15} />
        </Link>
      </div>

      {markets.length === 0 ? (
        <EmptyState
          title="No markets yet"
          description="Create your first prediction market to get started."
          ctaLabel="New market"
          ctaHref="/admin/markets/new"
        />
      ) : (
        <div className="space-y-3">
          {markets.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-4 border border-foreground bg-card p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-foreground px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    {CATEGORY_LABELS[m.category]}
                  </span>
                  <span
                    className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLE[m.status]}`}
                  >
                    {m.status}
                  </span>
                  {m.market_type === "token" && (
                    <span className="border border-gold px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
                      token
                    </span>
                  )}
                </div>
                <div className="mt-1.5 truncate text-sm font-medium">
                  {m.title}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground/60">
                  {m.market_options.length} options · {m.total_picks} picks ·
                  closes {formatDate(m.closes_at)}
                </div>
              </div>
              <MarketRowActions id={m.id} status={m.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
