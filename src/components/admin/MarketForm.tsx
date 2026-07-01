"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createMarket, updateMarket } from "@/lib/actions/admin";
import type { Market, MarketOption } from "@/lib/supabase/types";

const CATEGORIES = ["chapter", "anime", "rankings", "characters", "community"] as const;

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function MarketForm({
  market,
  options,
}: {
  market?: Market;
  options?: MarketOption[];
}) {
  const router = useRouter();
  const editing = !!market;

  const [title, setTitle] = useState(market?.title ?? "");
  const [slug, setSlug] = useState(market?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(editing);
  const [description, setDescription] = useState(market?.description ?? "");
  const [category, setCategory] = useState<string>(market?.category ?? "chapter");
  const [marketType, setMarketType] = useState<string>(
    market?.market_type ?? "free",
  );
  const [status, setStatus] = useState<string>(
    market?.status === "open" ? "open" : "draft",
  );
  const [closesAt, setClosesAt] = useState(
    market ? toLocalInput(market.closes_at) : "",
  );
  const [settlementRule, setSettlementRule] = useState(
    market?.settlement_rule ?? "",
  );
  const [feeBps, setFeeBps] = useState(String(market?.platform_fee_bps ?? 200));
  const [opts, setOpts] = useState<string[]>(
    options && options.length
      ? options.map((o) => o.label)
      : ["", ""],
  );
  const [saving, setSaving] = useState(false);

  const onTitle = (v: string) => {
    setTitle(v);
    if (!slugTouched) setSlug(slugify(v));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = editing
      ? await updateMarket({
          id: market!.id,
          title,
          description,
          category,
          closes_at: closesAt,
          settlement_rule: settlementRule,
          platform_fee_bps: feeBps,
        })
      : await createMarket({
          title,
          slug,
          description,
          category,
          market_type: marketType,
          status,
          closes_at: closesAt,
          settlement_rule: settlementRule,
          platform_fee_bps: feeBps,
          options: opts
            .map((label) => ({ label: label.trim() }))
            .filter((o) => o.label.length > 0),
        });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(editing ? "Market updated." : "Market created.");
    router.push("/admin/markets");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5">
      {marketType === "token" && (
        <div className="border border-gold/50 bg-gold/5 px-4 py-3 text-xs text-muted-foreground">
          Token markets require an on-chain escrow flow before they accept real
          participation. They will display as “coming soon” until that is live.
        </div>
      )}

      <FieldText label="Title" value={title} onChange={onTitle} required />
      {!editing && (
        <FieldText
          label="Slug"
          value={slug}
          onChange={(v) => {
            setSlug(v);
            setSlugTouched(true);
          }}
          hint="lowercase-with-dashes"
          required
        />
      )}
      <FieldArea
        label="Description"
        value={description}
        onChange={setDescription}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldSelect
          label="Category"
          value={category}
          onChange={setCategory}
          options={CATEGORIES.map((c) => ({ value: c, label: c }))}
        />
        {!editing ? (
          <FieldSelect
            label="Market type"
            value={marketType}
            onChange={setMarketType}
            options={[
              { value: "free", label: "free" },
              { value: "token", label: "token" },
            ]}
          />
        ) : (
          <FieldStatic label="Market type" value={market!.market_type} />
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldText
          label="Closes at"
          type="datetime-local"
          value={closesAt}
          onChange={setClosesAt}
          required
        />
        <FieldText
          label="Platform fee (bps, 0–1000)"
          type="number"
          value={feeBps}
          onChange={setFeeBps}
          required
        />
      </div>

      {!editing && (
        <FieldSelect
          label="Initial status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "draft", label: "draft" },
            { value: "open", label: "open" },
          ]}
        />
      )}

      <FieldArea
        label="Settlement rule"
        value={settlementRule}
        onChange={setSettlementRule}
        placeholder="e.g. Official chapter release only."
        required
      />

      {/* options */}
      <div>
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
          Options {editing && "(read-only in edit)"}
        </span>
        <div className="space-y-2">
          {opts.map((o, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={o}
                disabled={editing}
                placeholder={`Option ${i + 1}`}
                onChange={(e) =>
                  setOpts((prev) =>
                    prev.map((p, idx) => (idx === i ? e.target.value : p)),
                  )
                }
                className="w-full border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent disabled:opacity-60"
              />
              {!editing && opts.length > 2 && (
                <button
                  type="button"
                  onClick={() =>
                    setOpts((prev) => prev.filter((_, idx) => idx !== i))
                  }
                  className="border border-foreground px-3 text-sm hover:bg-muted/50"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setOpts((prev) => [...prev, ""])}
            className="mt-2 border border-foreground px-3 py-1.5 text-xs font-medium hover:bg-muted/50"
          >
            + Add option
          </button>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-border pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-foreground px-5 py-2.5 text-sm transition-colors hover:bg-muted/50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="border border-foreground bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent disabled:opacity-60"
        >
          {saving ? "Saving…" : editing ? "Save changes" : "Create market"}
        </button>
      </div>
    </form>
  );
}

function FieldText({
  label,
  value,
  onChange,
  type = "text",
  hint,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
        {label}
        {hint && <span className="normal-case tracking-normal">{hint}</span>}
      </span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}

function FieldArea({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
        {label}
      </span>
      <textarea
        value={value}
        rows={2}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y border border-foreground bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-foreground bg-background px-3 py-2 text-sm capitalize outline-none focus:border-accent"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function FieldStatic({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
        {label}
      </span>
      <div className="border border-foreground/40 px-3 py-2 text-sm capitalize text-muted-foreground">
        {value}
      </div>
    </div>
  );
}
