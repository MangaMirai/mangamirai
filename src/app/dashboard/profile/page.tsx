import {
  fetchDashboardStats,
  fetchMyPicks,
  fetchUserBadges,
  CATEGORY_LABELS,
} from "@/lib/queries";
import { getProfile } from "@/lib/auth";
import { Hanko } from "@/components/brand/Hanko";
import { WalletConnect } from "@/components/wallet/WalletConnect";
import { ProfileEditForm } from "@/components/profile/ProfileEditForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconBadge } from "@/components/ui/Icons";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const [profile, stats, badges, picks] = await Promise.all([
    getProfile(),
    fetchDashboardStats(),
    fetchUserBadges(),
    fetchMyPicks(),
  ]);

  const name = profile?.display_name || profile?.username || "reader";
  const handle = profile?.username ? `@${profile.username}` : "";
  const isFounder = badges.some((b) => b.key === "founder");
  const history = picks.slice(0, 8);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* header card */}
      <div className="relative overflow-hidden border border-foreground bg-card">
        <div className="absolute right-5 top-5 opacity-80">
          <Hanko size={52} />
        </div>
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center border border-foreground bg-foreground text-3xl font-semibold text-background">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{name}</h2>
            {handle && (
              <p className="text-sm text-muted-foreground/60">{handle}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {isFounder && (
                <span className="border border-gold px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
                  Founder
                </span>
              )}
              <span className="border border-foreground px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider">
                Fee tier · {profile?.fee_tier ?? "standard"}
              </span>
              <span className="text-[11px] uppercase text-muted-foreground/60">
                {profile?.language === "jp" ? "日本語" : "English"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* stats + wallet */}
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            {
              l: "Mirai Score",
              v: stats.accuracy === null ? "—" : `${stats.accuracy}%`,
            },
            {
              l: "Accuracy",
              v: stats.accuracy === null ? "—" : `${stats.accuracy}%`,
            },
            { l: "XP", v: stats.xp.toLocaleString() },
            { l: "Rank", v: stats.rank === null ? "—" : `#${stats.rank}` },
          ].map((s) => (
            <div key={s.l} className="border border-foreground bg-card p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
                {s.l}
              </div>
              <div className="mt-2 text-2xl font-semibold tabular-nums">
                {s.v}
              </div>
            </div>
          ))}
        </div>

        <WalletConnect />
      </div>

      <ProfileEditForm profile={profile} />

      {/* badges */}
      <div>
        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <IconBadge size={18} className="text-accent" /> Badges
        </h3>
        {badges.length === 0 ? (
          <EmptyState
            title="No badges yet"
            description="Badges are awarded as you make and resolve predictions."
          />
        ) : (
          <div className="flex flex-wrap gap-3">
            {badges.map((b) => (
              <div
                key={b.key}
                className="flex items-center gap-2 border border-foreground bg-card px-4 py-2.5"
                title={b.description ?? undefined}
              >
                <span className="flex h-6 w-6 items-center justify-center bg-accent text-[10px] font-bold text-background">
                  {b.name.charAt(0)}
                </span>
                <span className="text-sm font-medium">{b.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* prediction history */}
      <div>
        <h3 className="mb-3 text-lg font-semibold">Prediction history</h3>
        {history.length === 0 ? (
          <EmptyState
            title="No predictions yet"
            description="Your prediction history will appear here once you make your first pick."
            ctaLabel="Explore markets"
            ctaHref="/dashboard/explore"
          />
        ) : (
          <div className="overflow-hidden border border-foreground bg-card">
            {history.map((p, i) => (
              <div
                key={p.id}
                className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 ${
                  i !== history.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="border border-foreground px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {p.category ? CATEGORY_LABELS[p.category] : "—"}
                    </span>
                    <span className="truncate text-sm font-medium">
                      {p.title}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground/60">
                    Picked{" "}
                    <span className="text-foreground">
                      {p.chosen_label ?? "—"}
                    </span>
                    {(p.status === "won" || p.status === "lost") && (
                      <> · {formatDate(p.resolved_at)}</>
                    )}
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[11px] font-semibold uppercase tracking-wider ${
                    p.status === "won"
                      ? "text-foreground"
                      : p.status === "lost"
                        ? "text-accent"
                        : "text-muted-foreground/60"
                  }`}
                >
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
