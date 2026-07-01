"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { submitSuggestion } from "@/lib/actions/suggestions";
import { useAuth } from "@/lib/supabase/provider";

const CATEGORIES = [
  "chapter",
  "anime",
  "rankings",
  "characters",
  "community",
] as const;

export function SuggestForm() {
  const router = useRouter();
  const { user, configured } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("chapter");
  const [closesAt, setClosesAt] = useState("");
  const [options, setOptions] = useState<string[]>(["Yes", "No"]);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured || !user) {
      toast.error("Please sign in to suggest a market.");
      return;
    }
    setSaving(true);
    const res = await submitSuggestion({
      title,
      description,
      category,
      options,
      proposed_closes_at: closesAt,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Suggestion submitted for review.");
    setTitle("");
    setDescription("");
    setOptions(["Yes", "No"]);
    setClosesAt("");
    router.refresh();
  };

  return (
    <form
      onSubmit={submit}
      className="border border-foreground bg-card p-5 space-y-5"
    >
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
          Market question
        </span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Will the masked ronin reveal his clan mark in Chapter 42?"
          className="w-full border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
          Context (optional)
        </span>
        <textarea
          value={description}
          rows={2}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full resize-y border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
            Category
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-foreground bg-background px-3 py-2 text-sm capitalize outline-none focus:border-accent"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
            Suggested close (optional)
          </span>
          <input
            type="datetime-local"
            value={closesAt}
            onChange={(e) => setClosesAt(e.target.value)}
            className="w-full border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
          Options
        </span>
        <div className="space-y-2">
          {options.map((o, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={o}
                placeholder={`Option ${i + 1}`}
                onChange={(e) =>
                  setOptions((prev) =>
                    prev.map((p, idx) => (idx === i ? e.target.value : p)),
                  )
                }
                className="w-full border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
              />
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() =>
                    setOptions((prev) => prev.filter((_, idx) => idx !== i))
                  }
                  className="border border-foreground px-3 text-sm hover:bg-muted/50"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOptions((prev) => [...prev, ""])}
          className="mt-2 border border-foreground px-3 py-1.5 text-xs font-medium hover:bg-muted/50"
        >
          + Add option
        </button>
      </div>

      <div className="flex justify-end border-t border-border pt-5">
        <button
          type="submit"
          disabled={saving}
          className="border border-foreground bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent disabled:opacity-60"
        >
          {saving ? "Submitting…" : "Submit suggestion"}
        </button>
      </div>
    </form>
  );
}
