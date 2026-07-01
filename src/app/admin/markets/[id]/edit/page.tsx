import { notFound } from "next/navigation";
import { fetchAdminMarket } from "@/lib/admin-queries";
import { MarketForm } from "@/components/admin/MarketForm";

export const dynamic = "force-dynamic";

export default async function EditMarketPage({
  params,
}: {
  params: { id: string };
}) {
  const market = await fetchAdminMarket(params.id);
  if (!market) notFound();

  const options = [...market.market_options].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Edit market</h2>
        <p className="mt-1 text-sm text-muted-foreground/70">{market.title}</p>
      </div>
      <MarketForm market={market} options={options} />
    </div>
  );
}
