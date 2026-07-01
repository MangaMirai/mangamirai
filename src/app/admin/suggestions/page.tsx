import { fetchSuggestions } from "@/lib/admin-queries";
import { CATEGORY_LABELS } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { SuggestionActions } from "@/components/admin/SuggestionActions";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  pending: "border-foreground text-foreground",
  approved: "border-foreground bg-foreground text-background",
  rejected: "border-accent text-accent",
};

export default async function AdminSuggestionsPage() {
  const suggestions = await fetchSuggestions();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Market suggestions
        </h2>
        <p className="mt-1 text-sm text-muted-foreground/70">
          Community-submitted market ideas.
        </p>
      </div>

      {suggestions.length === 0 ? (
        <EmptyState
          title="No suggestions yet"
          description="Reader-submitted market ideas will appear here for review."
        />
      ) : (
        <div className="space-y-3">
          {suggestions.map((s) => (
            <div
              key={s.id}
              className="border border-foreground bg-card p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border border-foreground px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {CATEGORY_LABELS[s.category]}
                    </span>
                    <span
                      className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLE[s.status]}`}
                    >
                      {s.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-medium">{s.title}</div>
                  {s.description && (
                    <p className="mt-1 text-sm text-muted-foreground/75">
                      {s.description}
                    </p>
                  )}
                  <div className="mt-1 text-xs text-muted-foreground/60">
                    by {s.profiles?.username ?? "reader"} · {formatDate(s.created_at)}
                  </div>
                </div>
                {s.status === "pending" && <SuggestionActions id={s.id} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
