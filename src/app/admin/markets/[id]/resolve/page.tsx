import { notFound, redirect } from "next/navigation";
import { fetchAdminMarket } from "@/lib/admin-queries";
import { ResolveForm } from "@/components/admin/ResolveForm";

export const dynamic = "force-dynamic";

export default async function ResolveMarketPage({
  params,
}: {
  params: { id: string };
}) {
  const market = await fetchAdminMarket(params.id);
  if (!market) notFound();
  if (market.status === "resolved" || market.status === "cancelled") {
    redirect("/admin/markets");
  }

  const options = [...market.market_options].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Resolve market</h2>
        <p className="mt-1 text-sm text-muted-foreground/70">
          Select the winning outcome. This grades every prediction and awards XP.
        </p>
      </div>
      <ResolveForm market={market} options={options} />
    </div>
  );
}
