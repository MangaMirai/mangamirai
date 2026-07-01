"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { Hanko } from "@/components/brand/Hanko";
import { LangToggle, ThemeToggle } from "@/components/layout/Toggles";

/** Split-screen auth shell: form panel + inked brand panel. */
export function AuthShell({
  children,
  quote,
}: {
  children: React.ReactNode;
  quote: string;
}) {
  return (
    <div className="flex min-h-screen">
      {/* form side */}
      <div className="paper-texture relative flex flex-1 flex-col">
        <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
          <Logo />
          <div className="flex items-center gap-3">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>
        <div className="relative z-10 flex flex-1 items-center justify-center px-6 pb-16 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-sm"
          >
            {children}
          </motion.div>
        </div>
      </div>

      {/* brand side */}
      <div className="relative hidden w-[42%] flex-col justify-between overflow-hidden border-l border-foreground bg-foreground p-10 text-background lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(247,243,234,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(247,243,234,0.6) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        {/* ensō */}
        <svg viewBox="0 0 300 300" className="pointer-events-none absolute -right-16 top-1/2 w-[380px] -translate-y-1/2 opacity-20">
          <path
            d="M90 90c-45 15-55 80-10 105s120 5 120-45c0-38-50-50-78-38"
            fill="none"
            stroke="var(--paper)"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 flex items-center justify-between">
          <span className="font-jp text-sm text-background/50">未来を予測する</span>
          <Hanko size={40} />
        </div>

        <div className="relative z-10">
          <p className="max-w-sm text-2xl font-semibold leading-snug tracking-tight">
            {quote}
          </p>
          <div className="mt-8 flex items-center gap-3 border-t border-background/15 pt-6 text-sm text-background/60">
            <span>Spoiler-safe</span>
            <span className="h-1 w-1 rounded-full bg-background/40" />
            <span>Fan-powered</span>
            <span className="h-1 w-1 rounded-full bg-background/40" />
            <span>Built for readers</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OAuthButtons() {
  return null;
}

export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground/40">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function AuthLink({ children, href }: { children: React.ReactNode; href: string }) {
  return (
    <Link href={href} className="font-medium text-foreground underline underline-offset-2 hover:text-accent">
      {children}
    </Link>
  );
}
