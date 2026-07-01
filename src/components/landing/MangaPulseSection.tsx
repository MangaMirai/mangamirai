import { SectionHeader } from "./SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { IconTrend, IconBolt, IconBook, IconPulse } from "@/components/ui/Icons";

// Feature bullets (no fabricated live counts). The panel below is a labelled
// EXAMPLE of the briefing — real MangaPulse renders live platform activity.
const features = [
  { icon: IconTrend, label: "Trending titles" },
  { icon: IconBook, label: "Markets closing soon" },
  { icon: IconBolt, label: "Prediction heat" },
  { icon: IconPulse, label: "Probability shifts" },
];

const EXAMPLE_PULSE = [
  { title: "Masked Ronin Saga", meta: "Chapter theory", delta: 8 },
  { title: "Moon Blade Chronicle", meta: "Rankings", delta: 6 },
  { title: "Red Lantern Academy", meta: "Anime watch", delta: -3 },
  { title: "Thunder Petal", meta: "Anime watch", delta: 4 },
];

export function MangaPulseSection() {
  return (
    <section id="pulse" className="scroll-mt-16 border-b border-foreground py-20">
      <div className="container-mm grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeader
            eyebrow="MangaPulse"
            jp="マンガパルス"
            title="A Daily Signal for Manga Fans"
            subtitle="MangaPulse is your spoiler-safe daily signal, built from live platform activity. Track trending titles, markets closing soon, prediction heat, and probability shifts in one clean view."
          />
          <Reveal delay={0.1}>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {features.map((c) => (
                <li
                  key={c.label}
                  className="flex items-center gap-3 border border-foreground bg-card px-4 py-3 text-sm"
                >
                  <c.icon size={18} className="shrink-0 text-accent" />
                  <span className="text-muted-foreground/85">{c.label}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* labelled example briefing panel */}
        <Reveal delay={0.15}>
          <div className="border border-foreground bg-card shadow-[6px_6px_0_0_rgb(var(--foreground))]">
            <div className="flex items-center justify-between border-b border-foreground px-5 py-3">
              <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                Example · Today&apos;s Pulse
              </span>
              <span className="font-jp text-sm text-accent">今日</span>
            </div>
            <div className="divide-y divide-border">
              {EXAMPLE_PULSE.map((t, i) => (
                <div
                  key={t.title}
                  className="flex items-center justify-between px-5 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs tabular-nums text-muted-foreground/40">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="text-sm font-medium">{t.title}</div>
                      <div className="text-[11px] text-muted-foreground/60">
                        {t.meta}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      t.delta >= 0 ? "text-foreground" : "text-accent"
                    }`}
                  >
                    {t.delta >= 0 ? "▲" : "▼"} {Math.abs(t.delta)}%
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-foreground px-5 py-3 text-[11px] text-muted-foreground/60">
              Spoiler-safe summaries only · Illustrative example
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
