import { SectionHeader } from "./SectionHeader";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { IconCompass, IconTarget, IconTrend } from "@/components/ui/Icons";

const steps = [
  {
    n: "01",
    jp: "選ぶ",
    icon: IconCompass,
    title: "Pick a prediction",
    body: "Choose from chapter theories, anime announcements, rankings, and fandom trends.",
  },
  {
    n: "02",
    jp: "予測",
    icon: IconTarget,
    title: "Make your call",
    body: "Lock in your pick before the market closes.",
  },
  {
    n: "03",
    jp: "積む",
    icon: IconTrend,
    title: "Build your Mirai Score",
    body: "Resolved picks improve your accuracy, XP, badges, and leaderboard rank.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="border-b border-foreground py-20">
      <div className="container-mm">
        <SectionHeader
          eyebrow="How it works"
          jp="使い方"
          title="Three steps from theory to track record"
        />

        <RevealGroup className="mt-12 grid gap-px overflow-hidden border border-foreground bg-border md:grid-cols-3">
          {steps.map((s) => (
            <RevealItem key={s.n} className="bg-card">
              <div className="group relative h-full p-8 transition-colors hover:bg-muted/50">
                <div className="pointer-events-none absolute right-4 top-4 h-4 w-4 border-r border-t border-border opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="flex items-center justify-between">
                  <s.icon size={26} className="text-foreground" />
                  <span className="font-jp text-lg text-muted-foreground/40">{s.jp}</span>
                </div>
                <div className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  Step {s.n}
                </div>
                <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground/75">
                  {s.body}
                </p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
