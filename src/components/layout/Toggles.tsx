"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { IconMoon, IconSun } from "@/components/ui/Icons";

export function LangToggle() {
  const { lang, setLang } = useI18n();
  return (
    <div className="inline-flex items-center border border-border text-[11px] font-semibold uppercase tracking-[0.12em]">
      <button
        onClick={() => setLang("en")}
        aria-label="Switch to English"
        aria-pressed={lang === "en"}
        className={`px-2.5 py-1 transition-colors ${
          lang === "en" ? "bg-foreground text-background" : "text-foreground hover:bg-muted"
        }`}
      >
        EN
      </button>
      <button
        onClick={() => setLang("jp")}
        aria-label="日本語に切り替える"
        aria-pressed={lang === "jp"}
        className={`px-2.5 py-1 font-jp transition-colors ${
          lang === "jp" ? "bg-foreground text-background" : "text-foreground hover:bg-muted"
        }`}
      >
        日本
      </button>
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Render a stable, theme-agnostic placeholder until mounted so the
  // server-rendered markup never mismatches the client's stored theme.
  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-8 w-8 items-center justify-center border border-border text-foreground"
      >
        <IconSun size={16} />
      </span>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      className="inline-flex h-8 w-8 items-center justify-center border border-border text-foreground transition-colors hover:bg-foreground hover:text-background"
    >
      {isDark ? <IconMoon size={16} /> : <IconSun size={16} />}
    </button>
  );
}
