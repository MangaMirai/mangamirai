import Link from "next/link";
import { fetchAdminStats } from "@/lib/admin-queries";
import { IconArrow } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const stats = await fetchAdminStats();

  const cards = [
    { l: "Total markets", v: stats.total },
    { l: "Open", v: stats.open },
    { l: "Resolved", v: stats.resolved },
    { l: "Drafts", v: stats.draft },
    { l: "Pending suggestions", v: stats.pendingSuggestions },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Admin</h2>
          <p className="mt-1 text-sm text-muted-foreground/70">
            Create, publish, and resolve prediction markets.
          </p>
        </div>
        <Link
          href="/admin/markets/new"
          className="inline-flex items-center gap-2 border border-foreground bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent"
        >
          New market <IconArrow size={15} />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.l} className="border border-foreground bg-card p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
              {c.l}
            </div>
            <div className="mt-2 text-3xl font-semibold tabular-nums">{c.v}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/markets"
          className="border border-foreground bg-card p-5 transition-colors hover:bg-muted/40"
        >
          <div className="text-sm font-semibold">Manage markets</div>
          <p className="mt-1 text-sm text-muted-foreground/70">
            Open drafts, close, cancel, edit, and resolve markets.
          </p>
        </Link>
        <Link
          href="/admin/suggestions"
          className="border border-foreground bg-card p-5 transition-colors hover:bg-muted/40"
        >
          <div className="text-sm font-semibold">Review suggestions</div>
          <p className="mt-1 text-sm text-muted-foreground/70">
            Community market suggestions awaiting review.
          </p>
        </Link>
      </div>
    </div>
  );
}
