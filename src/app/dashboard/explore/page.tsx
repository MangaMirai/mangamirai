import { fetchMarkets } from "@/lib/queries";
import { ExploreClient } from "@/components/markets/ExploreClient";

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const markets = await fetchMarkets("all");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="font-jp text-sm text-accent">予測マーケット</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">
          Explore Predictions
        </h2>
        <p className="mt-1 text-sm text-muted-foreground/70">
          {markets.length} open market{markets.length === 1 ? "" : "s"} ·
          spoiler-safe by design
        </p>
      </div>

      <ExploreClient markets={markets} />
    </div>
  );
}
