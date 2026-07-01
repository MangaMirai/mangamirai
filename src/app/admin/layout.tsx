import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser, getProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/layout/Toggles";

export const dynamic = "force-dynamic";

const navItems = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/markets", label: "Markets" },
  { href: "/admin/markets/new", label: "New Market" },
  { href: "/admin/suggestions", label: "Suggestions" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Server-side admin gate (middleware already ensured a session exists).
  if (isSupabaseConfigured) {
    const user = await getUser();
    if (!user) redirect("/signin?redirect=/admin");
    const profile = await getProfile();
    if (profile?.role !== "admin") redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-foreground bg-background lg:flex">
        <div className="flex h-16 items-center border-b border-foreground px-5">
          <Logo href="/admin" />
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block border border-transparent px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-foreground p-3">
          <Link
            href="/dashboard"
            className="block px-3 py-2 text-xs text-muted-foreground underline underline-offset-2"
          >
            ← Back to app
          </Link>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-foreground bg-background/85 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-2">
            <span className="border border-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-accent">
              Admin
            </span>
            <span className="text-sm font-medium text-muted-foreground/70 lg:hidden">
              <Link href="/admin/markets" className="hover:text-accent">
                Markets
              </Link>{" "}
              ·{" "}
              <Link href="/admin/markets/new" className="hover:text-accent">
                New
              </Link>{" "}
              ·{" "}
              <Link href="/admin/suggestions" className="hover:text-accent">
                Suggestions
              </Link>
            </span>
          </div>
          <ThemeToggle />
        </header>
        <main className="flex-1 px-5 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
