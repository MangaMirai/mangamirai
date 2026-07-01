"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/ui/Reveal";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProbabilityBar } from "@/components/ui/ProbabilityBar";
import { IconTrophy, IconPulse, IconFlame } from "@/components/ui/Icons";

/**
 * A labelled EXAMPLE of the dashboard UI for the marketing page. All values
 * here are illustrative sample content (clearly marked "Example preview") — the
 * real dashboard renders live data from Supabase.
 */
const EXAMPLE = {
  miraiScore: 72,
  activePicks: 12,
  resolvedPicks: 38,
  rank: 128,
  xp: 5760,
  xpToNext: 8000,
  featured: {
    category: "Chapter Theory",
    question: "Will the masked ronin reveal his clan mark in Chapter 42?",
    optionLabel: "Yes",
    optionPct: 68,
  },
  pulse: [
    { title: "Masked Ronin Saga", delta: 8 },
    { title: "Moon Blade Chronicle", delta: 6 },
    { title: "Red Lantern Academy", delta: -3 },
  ],
  leaders: [
    { name: "InkRonin", streak: 19 },
    { name: "PanelProphet", streak: 12 },
    { name: "ArcWatcher", streak: 21 },
  ],
};

export function DashboardPreview() {
  const xpPct = Math.round((EXAMPLE.xp / EXAMPLE.xpToNext) * 100);

  return (
    <section className="border-b border-foreground bg-muted/40 py-20">
      <div className="container-mm">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow justify-center">
              <span className="h-px w-6 bg-accent" />
              Inside MangaMirai
              <span className="font-jp normal-case tracking-normal text-muted-foreground/50">
                アプリの中
              </span>
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              A simple daily dashboard for manga fans who love being right
            </h2>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mx-auto mt-12 max-w-5xl border-2 border-foreground bg-card shadow-[8px_8px_0_0_rgb(var(--foreground))]">
            {/* window chrome */}
            <div className="flex items-center gap-2 border-b border-foreground px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full border border-foreground" />
              <span className="h-2.5 w-2.5 rounded-full border border-foreground" />
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
              <span className="ml-3 text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground/60">
                Example preview
              </span>
            </div>

            <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1.1fr_1fr]">
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <StatCard label="Mirai Score" value={`${EXAMPLE.miraiScore}%`} icon="spark" accent index={0} />
                  <StatCard label="Active Picks" value={EXAMPLE.activePicks} icon="target" index={1} />
                  <StatCard label="Resolved Picks" value={EXAMPLE.resolvedPicks} icon="check" index={2} />
                  <StatCard label="Rank" value={`#${EXAMPLE.rank}`} icon="trophy" index={3} />
                </div>

                <div className="border border-foreground bg-background p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">XP Progress</span>
                    <span className="tabular-nums text-muted-foreground/70">
                      {EXAMPLE.xp.toLocaleString()} / {EXAMPLE.xpToNext.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden border border-foreground bg-muted">
                    <motion.div
                      className="h-full bg-accent"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${xpPct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                    />
                  </div>
                </div>

                <div className="border border-foreground bg-background p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
                      Featured Market
                    </span>
                    <span className="border border-foreground px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                      {EXAMPLE.featured.category}
                    </span>
                  </div>
                  <p className="text-sm font-semibold leading-snug">
                    {EXAMPLE.featured.question}
                  </p>
                  <div className="mt-3">
                    <ProbabilityBar
                      value={EXAMPLE.featured.optionPct}
                      label={EXAMPLE.featured.optionLabel}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="border border-foreground bg-background p-4">
                  <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
                    <IconPulse size={13} className="text-accent" /> MangaPulse — Today
                  </div>
                  <div className="space-y-2">
                    {EXAMPLE.pulse.map((t) => (
                      <div key={t.title} className="flex items-center justify-between text-xs">
                        <span className="truncate font-medium">{t.title}</span>
                        <span className={t.delta >= 0 ? "text-foreground" : "text-accent"}>
                          {t.delta >= 0 ? "▲" : "▼"} {Math.abs(t.delta)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-foreground bg-background p-4">
                  <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
                    Recent Activity
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="truncate pr-2">Picked &quot;Yes&quot; — clan mark reveal</span>
                      <span className="shrink-0 text-muted-foreground/60">2h ago</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="truncate pr-2">Resolved · Glass Serpent reads</span>
                      <span className="shrink-0 font-semibold text-gold">+10 XP</span>
                    </div>
                  </div>
                </div>

                <div className="border border-foreground bg-background p-4">
                  <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
                    <IconTrophy size={13} className="text-accent" /> Mini Leaderboard
                  </div>
                  <div className="space-y-2">
                    {EXAMPLE.leaders.map((u, i) => (
                      <div key={u.name} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2">
                          <span className="w-3 tabular-nums text-muted-foreground/50">
                            {i + 1}
                          </span>
                          <span className="font-medium">{u.name}</span>
                        </span>
                        <span className="flex items-center gap-1 tabular-nums text-muted-foreground/70">
                          <IconFlame size={11} className="text-accent" />
                          {u.streak}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
