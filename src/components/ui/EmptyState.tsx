import Link from "next/link";
import { IconArrow } from "@/components/ui/Icons";

export function EmptyState({
  title,
  description,
  ctaLabel,
  ctaHref,
  jp,
}: {
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  jp?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-border bg-card/40 px-6 py-16 text-center">
      {jp && <span className="font-jp text-sm text-muted-foreground/40">{jp}</span>}
      <h3 className="mt-2 text-base font-semibold">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground/70">
          {description}
        </p>
      )}
      {ctaLabel && ctaHref && (
        <Link
          href={ctaHref}
          className="mt-5 inline-flex items-center gap-2 border border-foreground bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent"
        >
          {ctaLabel} <IconArrow size={15} />
        </Link>
      )}
    </div>
  );
}
