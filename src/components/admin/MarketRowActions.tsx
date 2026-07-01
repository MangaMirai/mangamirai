"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setMarketStatus, cancelMarket } from "@/lib/actions/admin";
import type { MarketStatus } from "@/lib/supabase/types";

export function MarketRowActions({
  id,
  status,
}: {
  id: string;
  status: MarketStatus;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<{ error?: string }>, ok: string) => {
    setBusy(true);
    const res = await fn();
    setBusy(false);
    if (res.error) toast.error(res.error);
    else {
      toast.success(ok);
      router.refresh();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "draft" && (
        <button
          disabled={busy}
          onClick={() =>
            run(() => setMarketStatus(id, "open"), "Market opened.")
          }
          className="border border-foreground px-2.5 py-1 text-xs font-medium hover:bg-foreground hover:text-background disabled:opacity-50"
        >
          Open
        </button>
      )}
      {status === "open" && (
        <button
          disabled={busy}
          onClick={() =>
            run(() => setMarketStatus(id, "closed"), "Market closed.")
          }
          className="border border-foreground px-2.5 py-1 text-xs font-medium hover:bg-foreground hover:text-background disabled:opacity-50"
        >
          Close
        </button>
      )}
      {(status === "open" || status === "closed") && (
        <Link
          href={`/admin/markets/${id}/resolve`}
          className="border border-accent px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent hover:text-background"
        >
          Resolve
        </Link>
      )}
      {status !== "resolved" && status !== "cancelled" && (
        <>
          <Link
            href={`/admin/markets/${id}/edit`}
            className="border border-foreground px-2.5 py-1 text-xs font-medium hover:bg-muted/50"
          >
            Edit
          </Link>
          <button
            disabled={busy}
            onClick={() => {
              if (confirm("Cancel this market? Predictions will be voided."))
                run(() => cancelMarket(id), "Market cancelled.");
            }}
            className="border border-foreground/40 px-2.5 py-1 text-xs font-medium text-muted-foreground hover:border-accent hover:text-accent disabled:opacity-50"
          >
            Cancel
          </button>
        </>
      )}
    </div>
  );
}
