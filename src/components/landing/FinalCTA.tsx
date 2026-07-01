import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { Hanko } from "@/components/brand/Hanko";
import { IconArrow } from "@/components/ui/Icons";

export function FinalCTA() {
  return (
    <section className="paper-texture relative overflow-hidden bg-foreground py-24 text-background">
      <div className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{
        backgroundImage:
          "linear-gradient(rgba(247,243,234,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(247,243,234,0.5) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }} />
      <div className="container-mm relative text-center">
        <Reveal>
          <div className="mx-auto mb-8 flex w-fit items-center justify-center rounded-full border border-background/25 p-4">
            <Hanko size={40} />
          </div>
        </Reveal>
        <Reveal delay={0.05}>
          <span className="font-jp text-sm text-background/50">次の章は予測だ</span>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mx-auto mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            The Next Chapter Is a Prediction
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mx-auto mt-4 max-w-md text-base text-background/70">
            Turn your manga theories into a track record — predict, resolve, and climb.
          </p>
        </Reveal>
        <Reveal delay={0.2}>
          <Link
            href="/dashboard"
            className="mt-8 inline-flex items-center gap-2 border border-background bg-background px-8 py-3.5 text-sm font-medium text-foreground transition-colors hover:bg-transparent hover:text-background"
          >
            Enter MangaMirai <IconArrow size={16} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
