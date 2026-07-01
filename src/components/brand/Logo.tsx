import Link from "next/link";
import Image from "next/image";

export function Logo({
  href = "/",
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="relative flex h-8 w-8 items-center justify-center">
        <Image
          src="/logo-icon.png"
          alt="MangaMirai"
          width={32}
          height={32}
          className="h-8 w-8 object-contain"
          priority
        />
      </span>
      {!compact && (
        <span className="flex items-baseline gap-1.5">
          <span className="text-[17px] font-semibold tracking-tight text-foreground">
            MangaMirai
          </span>
          <span className="font-jp text-[13px] text-accent">未来</span>
        </span>
      )}
    </Link>
  );
}
