import { fetchMySuggestions } from "@/lib/queries";
import { CATEGORY_LABELS } from "@/lib/categories";
import { formatDate } from "@/lib/format";
import { SuggestForm } from "@/components/suggest/SuggestForm";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  pending: "border-foreground text-foreground",
  approved: "border-foreground bg-foreground text-background",
  rejected: "border-accent text-accent",
};

export default async function SuggestPage() {
  const suggestions = await fetchMySuggestions();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="font-jp text-sm text-accent">マーケット提案</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">
          Suggest a Market
        </h2>
        <p className="mt-1 text-sm text-muted-foreground/70">
          Propose a spoiler-safe market. An admin reviews every suggestion before
          it goes live.
        </p>
      </div>

      <SuggestForm />

      <div>
        <h3 className="mb-3 text-lg font-semibold">Your suggestions</h3>
        {suggestions.length === 0 ? (
          <div className="border border-dashed border-border bg-card/40 px-5 py-10 text-center text-sm text-muted-foreground/60">
            You haven&apos;t suggested any markets yet.
          </div>
        ) : (
          <div className="space-y-3">
            {suggestions.map((s) => (
              <div key={s.id} className="border border-foreground bg-card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-foreground px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    {CATEGORY_LABELS[s.category]}
                  </span>
                  <span
                    className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLE[s.status]}`}
                  >
                    {s.status}
                  </span>
                  <span className="ml-auto text-[11px] text-muted-foreground/60">
                    {formatDate(s.created_at)}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-medium">{s.title}</div>
                {s.admin_note && (
                  <p className="mt-2 border-t border-border pt-2 text-xs text-muted-foreground/70">
                    <span className="font-semibold uppercase tracking-wider">
                      Admin note:{" "}
                    </span>
                    {s.admin_note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
