"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionHeader } from "./SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

const faqs = [
  {
    q: "Is MangaMirai a subscription product?",
    a: "No. MangaMirai does not require a monthly subscription. The platform is designed around prediction markets and platform fees.",
  },
  {
    q: "How does MangaMirai make money?",
    a: "MangaMirai earns through a small platform fee or commission on eligible resolved markets.",
  },
  {
    q: "How are markets resolved?",
    a: "Every market includes a settlement rule before users make a prediction. Results are resolved using official releases, verified announcements, public rankings, or transparent platform rules.",
  },
  {
    q: "Do users get paid when they are right?",
    a: "MangaMirai is being built to support reward-based prediction markets. Final payout mechanics will depend on product, legal, token, and regional requirements.",
  },
  {
    q: "Are all markets token-based?",
    a: "Not necessarily. MangaMirai can support different market types over time, including free prediction markets, token-enabled markets, and community markets.",
  },
  {
    q: "Is this a manga reader?",
    a: "No. MangaMirai is a prediction and discovery layer for manga fans. It does not host manga chapters.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="border-b border-foreground py-20">
      <div className="container-mm grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeader
          eyebrow="FAQ"
          jp="よくある質問"
          title="Questions, answered"
          subtitle="Everything you need to know about how MangaMirai works."
        />

        <Reveal delay={0.1}>
          <div className="border border-foreground bg-card">
            {faqs.map((f, i) => (
              <div key={f.q} className="border-b border-border last:border-b-0">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-[15px] font-medium">{f.q}</span>
                  <span
                    className={`shrink-0 text-lg text-accent transition-transform ${
                      open === i ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground/75">
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
