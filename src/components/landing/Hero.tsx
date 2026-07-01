"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HeroIllustration } from "@/components/illustrations/HeroIllustration";
import { useI18n } from "@/lib/i18n";
import { IconArrow } from "@/components/ui/Icons";

const PILLARS = [
  { k: "Spoiler-safe", d: "Official settlement only" },
  { k: "Fan-powered", d: "Community predictions" },
  { k: "No subscription", d: "Small platform fee" },
];

export function Hero() {
  const { t } = useI18n();

  return (
    <section className="paper-texture relative overflow-hidden border-b border-foreground">
      {/* faint grid */}
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-[0.35]" />
      {/* vertical JP accent */}
      <div className="pointer-events-none absolute right-6 top-24 hidden text-muted-foreground/15 lg:block">
        <span className="vertical-jp font-jp text-2xl tracking-widest">予測の未来</span>
      </div>

      <div className="container-mm relative grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="eyebrow"
          >
            <span className="h-px w-6 bg-accent" />
            {t("hero.tag")}
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
          >
            {t("hero.title")}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground/80"
          >
            {t("hero.sub")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/dashboard/explore"
              className="inline-flex items-center gap-2 border border-foreground bg-foreground px-6 py-3 text-sm font-medium text-background shadow-[4px_4px_0_0_rgb(var(--accent))] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_rgb(var(--accent))]"
            >
              {t("hero.cta1")} <IconArrow size={16} />
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 border border-foreground px-6 py-3 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
            >
              {t("hero.cta2")}
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-5 text-xs uppercase tracking-[0.15em] text-muted-foreground/60"
          >
            {t("hero.micro")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6"
          >
            {PILLARS.map((s) => (
              <div key={s.k}>
                <div className="text-sm font-semibold">{s.k}</div>
                <div className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground/60">
                  {s.d}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="relative">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
