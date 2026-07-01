import { fetchMyPicks } from "@/lib/queries";
import { PicksClient } from "@/components/picks/PicksClient";

export const dynamic = "force-dynamic";

export default async function PicksPage() {
  const picks = await fetchMyPicks();
  const resolved = picks.filter(
    (p) => p.status === "won" || p.status === "lost",
  );
  const active = picks.filter(
    (p) => p.status === "active" || p.status === "locked",
  );
  const wins = resolved.filter((p) => p.status === "won").length;
  const accuracy = resolved.length
    ? Math.round((wins / resolved.length) * 100)
    : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="font-jp text-sm text-accent">自分の予測</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">My Picks</h2>
        <p className="mt-1 text-sm text-muted-foreground/70">
          {active.length} active · {resolved.length} resolved
          {accuracy !== null ? ` · ${accuracy}% accuracy` : ""}
        </p>
      </div>

      <PicksClient picks={picks} />
    </div>
  );
}
