"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { LangToggle, ThemeToggle } from "@/components/layout/Toggles";
import { useI18n } from "@/lib/i18n";
import { IconArrow } from "@/components/ui/Icons";
import { useAuth } from "@/lib/supabase/provider";

export function PublicHeader() {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const authed = !!user;

  const links = [
    { href: "/dashboard/explore", label: t("nav.explore") },
    { href: "/#how", label: t("nav.how") },
    { href: "/#pulse", label: t("nav.pulse") },
    { href: "/#token", label: t("nav.token") },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-foreground bg-background/85 backdrop-blur-md">
      <div className="container-mm flex h-16 items-center justify-between">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-muted-foreground transition-colors hover:text-accent"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LangToggle />
          <ThemeToggle />
          {!loading && authed ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 border border-foreground bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent"
            >
              Dashboard <IconArrow size={15} />
            </Link>
          ) : (
            <>
              <Link
                href="/signin"
                className="text-sm text-muted-foreground transition-colors hover:text-accent"
              >
                {t("nav.signin")}
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 border border-foreground bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent"
              >
                {t("nav.launch")} <IconArrow size={15} />
              </Link>
            </>
          )}
        </div>

        <button
          className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 border border-foreground md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
        >
          <span className={`h-0.5 w-4 bg-foreground transition-transform ${open ? "translate-y-1 rotate-45" : ""}`} />
          <span className={`h-0.5 w-4 bg-foreground transition-transform ${open ? "-translate-y-1 -rotate-45" : ""}`} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-foreground md:hidden"
          >
            <div className="container-mm flex flex-col gap-4 py-5">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="text-sm text-muted-foreground"
                >
                  {l.label}
                </Link>
              ))}
              <div className="flex items-center gap-3 pt-2">
                <LangToggle />
                <ThemeToggle />
              </div>
              <div className="flex gap-3 pt-1">
                {authed ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="flex-1 border border-foreground bg-foreground py-2 text-center text-sm text-background"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/signin"
                      onClick={() => setOpen(false)}
                      className="flex-1 border border-foreground py-2 text-center text-sm"
                    >
                      {t("nav.signin")}
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setOpen(false)}
                      className="flex-1 border border-foreground bg-foreground py-2 text-center text-sm text-background"
                    >
                      {t("nav.launch")}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
