"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { reviewSuggestion } from "@/lib/actions/admin";

export function SuggestionActions({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const act = async (status: "approved" | "rejected") => {
    setBusy(true);
    const res = await reviewSuggestion(id, status);
    setBusy(false);
    if (res.error) toast.error(res.error);
    else {
      toast.success(status === "approved" ? "Approved." : "Rejected.");
      router.refresh();
    }
  };

  return (
    <div className="flex gap-2">
      <button
        disabled={busy}
        onClick={() => act("approved")}
        className="border border-foreground px-3 py-1 text-xs font-medium hover:bg-foreground hover:text-background disabled:opacity-50"
      >
        Approve
      </button>
      <button
        disabled={busy}
        onClick={() => act("rejected")}
        className="border border-foreground/40 px-3 py-1 text-xs font-medium text-muted-foreground hover:border-accent hover:text-accent disabled:opacity-50"
      >
        Reject
      </button>
    </div>
  );
}
