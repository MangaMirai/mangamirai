import { MarketForm } from "@/components/admin/MarketForm";

export const dynamic = "force-dynamic";

export default function NewMarketPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">New market</h2>
        <p className="mt-1 text-sm text-muted-foreground/70">
          Define the question, options, and settlement rule.
        </p>
      </div>
      <MarketForm />
    </div>
  );
}
