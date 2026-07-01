import Link from "next/link";
import {
  fetchDashboardStats,
  fetchFeaturedMarkets,
  fetchUserPredictions,
  CATEGORY_LABELS,
} from "@/lib/queries";
import { getProfile } from "@/lib/auth";
import { StatCard } from "@/components/dashboard/StatCard";
import { MarketCard } from "@/components/cards/MarketCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/format";
import { IconArrow } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export default async function DashboardOverview() {
  const [profile, stats, featured, predictions] = await Promise.all([
    getProfile(),
    fetchDashboardStats(),
    fetchFeaturedMarkets(4),
    fetchUserPredictions(),
  ]);

  const name = profile?.display_name || profile?.username || "reader";
  const recent = predictions.slice(0, 5);
  const noActivity = predictions.length === 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-jp text-sm text-accent">おかえりなさい</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">
            Welcome back, {name}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground/70">
            {stats.activePicks > 0
              ? `You have ${stats.activePicks} active pick${stats.activePicks === 1 ? "" : "s"} in play.`
              : "Make your first prediction to start building your Mirai Score."}
          </p>
        </div>
        <Link
          href="/dashboard/explore"
          className="inline-flex items-center gap-2 border border-foreground bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent"
        >
          Make a prediction <IconArrow size={15} />
        </Link>
      </div>

      {/* stat grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Mirai Score"
          value={stats.accuracy === null ? "—" : `${stats.accuracy}%`}
          sub={stats.accuracy === null ? "Not enough data" : "Accuracy-based"}
          icon="spark"
          accent
          index={0}
        />
        <StatCard
          label="Accuracy"
          value={stats.accuracy === null ? "—" : `${stats.accuracy}%`}
          sub={
            stats.resolvedPicks > 0
              ? `${stats.correctPicks} of ${stats.resolvedPicks} correct`
              : "No resolved picks yet"
          }
          icon="target"
          index={1}
        />
        <StatCard
          label="Rank"
          value={stats.rank === null ? "Unranked" : `#${stats.rank}`}
          sub="Global leaderboard"
          icon="trophy"
          index={2}
        />
        <StatCard
          label="Active Picks"
          value={stats.activePicks}
          sub="Currently in play"
          icon="target"
          index={3}
        />
        <StatCard
          label="Resolved Picks"
          value={stats.resolvedPicks}
          sub="All time"
          icon="check"
          index={4}
        />
        <StatCard
          label="XP"
          value={stats.xp}
          sub="Earned from resolutions"
          icon="spark"
          index={5}
        />
      </div>

      {/* featured markets */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Featured markets</h3>
          <Link
            href="/dashboard/explore"
            className="text-sm text-muted-foreground transition-colors hover:text-accent"
          >
            Explore all
          </Link>
        </div>
        {featured.length === 0 ? (
          <EmptyState
            jp="マーケット準備中"
            title="No open markets yet"
            description="Featured markets appear here once an admin publishes the first prediction market."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((m) => (
              <MarketCard key={m.id} market={m} />
            ))}
          </div>
        )}
      </div>

      {/* recent activity */}
      <div>
        <h3 className="mb-4 text-lg font-semibold">Recent prediction activity</h3>
        {noActivity ? (
          <EmptyState
            title="No predictions yet"
            description="Your recent picks will show up here after you make your first prediction."
            ctaLabel="Explore markets"
            ctaHref="/dashboard/explore"
          />
        ) : (
          <div className="overflow-hidden border border-foreground bg-card">
            {recent.map((p, i) => {
              const chosen = p.markets?.market_options.find(
                (o) => o.id === p.option_id,
              );
              return (
                <div
                  key={p.id}
                  className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 ${
                    i !== recent.length - 1 ? "border-b border-border" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="border border-foreground px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                        {p.markets ? CATEGORY_LABELS[p.markets.category] : "—"}
                      </span>
                      <span className="truncate text-sm font-medium">
                        {p.markets?.title ?? "Market"}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground/60">
                      Your pick:{" "}
                      <span className="text-foreground">
                        {chosen?.label ?? "—"}
                      </span>
                      {p.status !== "active" && <> · {formatDate(p.updated_at)}</>}
                    </div>
                  </div>
                  <StatusPill status={p.status} xp={p.xp_awarded} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusPill({ status, xp }: { status: string; xp: number }) {
  const label =
    status === "won"
      ? "Won"
      : status === "lost"
        ? "Lost"
        : status === "cancelled"
          ? "Cancelled"
          : "Active";
  const styles =
    status === "won"
      ? "border-foreground bg-foreground text-background"
      : status === "lost"
        ? "border-accent text-accent"
        : "border-foreground/30 text-muted-foreground";
  return (
    <div className="flex items-center gap-3">
      {xp > 0 && (
        <span className="text-xs font-semibold text-gold tabular-nums">
          +{xp} XP
        </span>
      )}
      <span
        className={`border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${styles}`}
      >
        {label}
      </span>
    </div>
  );
}
