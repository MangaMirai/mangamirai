import Link from "next/link";
import { SectionHeader } from "./SectionHeader";
import { MarketCard } from "@/components/cards/MarketCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { fetchFeaturedMarkets } from "@/lib/queries";
import { IconArrow } from "@/components/ui/Icons";

export async function LivePredictions() {
  const markets = await fetchFeaturedMarkets(4);

  return (
    <section className="border-b border-foreground py-20">
      <div className="container-mm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            eyebrow="Live now"
            jp="本日の予測"
            title="Today's Manga Predictions"
            subtitle="Real open markets, resolved against official releases. Make a call before they close."
          />
          {markets.length > 0 && (
            <Link
              href="/dashboard/explore"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-accent"
            >
              View all markets <IconArrow size={15} />
            </Link>
          )}
        </div>

        {markets.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              jp="ライブマーケット準備中"
              title="Live markets are being prepared"
              description="The first prediction markets are on the way. Create an account to be ready for the first drop."
              ctaLabel="Create account"
              ctaHref="/signup"
            />
          </div>
        ) : (
          <RevealGroup className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {markets.map((m) => (
              <RevealItem key={m.id}>
                <MarketCard market={m} />
              </RevealItem>
            ))}
          </RevealGroup>
        )}
      </div>
    </section>
  );
}
