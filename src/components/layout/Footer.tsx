"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { useI18n } from "@/lib/i18n";

const cols = [
  {
    title: "Product",
    links: [
      { label: "Explore", href: "/dashboard/explore" },
      { label: "How It Works", href: "/#how" },
      { label: "MangaPulse", href: "/dashboard/pulse" },
      { label: "Leaderboard", href: "/dashboard/leaderboard" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Markets", href: "/dashboard/explore" },
      { label: "Settlement Rules", href: "/#" },
      { label: "Market Suggestions", href: "/#" },
      { label: "Fees", href: "/#markets" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/#" },
      { label: "Orynth", href: "/#" },
      { label: "Contact", href: "/#" },
      { label: "Press", href: "/#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/#" },
      { label: "Privacy", href: "/#" },
      { label: "Risk Disclosure", href: "/#" },
      { label: "Token Terms", href: "/#" },
    ],
  },
];

export function Footer() {
  const { lang, setLang } = useI18n();

  return (
    <footer className="border-t border-foreground bg-background">
      <div className="container-mm py-14">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground/70">
              A spoiler-safe manga prediction market. Make your call, track your
              accuracy, climb the leaderboard.
            </p>
            <p className="mt-4 font-jp text-sm text-accent">未来を予測する</p>

            <div className="mt-6">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/60">
                Language
              </h4>
              <div className="mt-3 inline-flex border border-border text-xs">
                <button
                  onClick={() => setLang("en")}
                  aria-pressed={lang === "en"}
                  className={`px-3 py-1.5 transition-colors ${
                    lang === "en" ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => setLang("jp")}
                  aria-pressed={lang === "jp"}
                  className={`border-l border-border px-3 py-1.5 font-jp transition-colors ${
                    lang === "jp" ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  日本語
                </button>
              </div>
            </div>
          </div>
          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/60">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-accent"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground/60 sm:flex-row sm:items-center">
          <span>© 2026 MangaMirai. Fictional titles only. No copyrighted IP.</span>
          <span className="font-jp">スポイラーセーフ · ファン主導</span>
        </div>
      </div>
    </footer>
  );
}
