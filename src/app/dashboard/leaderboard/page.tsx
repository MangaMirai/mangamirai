import { fetchLeaderboard } from "@/lib/queries";
import { LeaderboardClient } from "@/components/leaderboard/LeaderboardClient";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const rows = await fetchLeaderboard(100);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="font-jp text-sm text-accent">ランキング</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">Leaderboard</h2>
        <p className="mt-1 text-sm text-muted-foreground/70">
          Ranked by correct predictions on resolved markets.
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          jp="結果待ち"
          title="No resolved predictions yet"
          description="The leaderboard will appear after the first market resolves."
        />
      ) : (
        <LeaderboardClient rows={rows} />
      )}
    </div>
  );
}
