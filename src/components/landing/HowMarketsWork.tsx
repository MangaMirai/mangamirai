import { SectionHeader } from "./SectionHeader";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { IconCompass, IconTarget, IconCheck, IconCoin } from "@/components/ui/Icons";

const cards = [
  {
    n: "01",
    jp: "選ぶ",
    icon: IconCompass,
    title: "Pick a Market",
    body: "Choose from manga chapter theories, anime announcements, rankings, character outcomes, and fandom trends.",
  },
  {
    n: "02",
    jp: "予測",
    icon: IconTarget,
    title: "Make Your Prediction",
    body: "Select your outcome before the market closes. Once closed, picks are locked until resolution.",
  },
  {
    n: "03",
    jp: "確定",
    icon: IconCheck,
    title: "Official Resolution",
    body: "Each market has a clear settlement rule. Results are resolved using official releases, public rankings, verified announcements, or transparent platform rules.",
  },
  {
    n: "04",
    jp: "手数料",
    icon: IconCoin,
    title: "Platform Fee",
    body: "MangaMirai earns through a small platform fee on resolved markets. No monthly subscription is required.",
  },
];

export function HowMarketsWork() {
  return (
    <section id="markets" className="border-b border-border py-20">
      <div className="container-mm">
        <SectionHeader
          eyebrow="The model"
          jp="マーケットの仕組み"
          title="How MangaMirai Markets Work"
          subtitle="Make your call before the market closes. If your prediction is right after official resolution, you share in the outcome pool."
          center
        />

        <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <RevealItem key={c.n}>
              <div className="group relative flex h-full flex-col border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-[4px_4px_0_0_rgb(var(--foreground))]">
                <div className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-border opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center border border-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <c.icon size={20} />
                  </div>
                  <span className="font-jp text-base text-muted-foreground/40">{c.jp}</span>
                </div>
                <div className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  Step {c.n}
                </div>
                <h3 className="mt-2 text-lg font-semibold">{c.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground/75">
                  {c.body}
                </p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
