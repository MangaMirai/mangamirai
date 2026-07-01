import { Reveal } from "@/components/ui/Reveal";

export function SectionHeader({
  eyebrow,
  jp,
  title,
  subtitle,
  center = false,
}: {
  eyebrow: string;
  jp?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}) {
  return (
    <Reveal>
      <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
        <span className={`eyebrow ${center ? "justify-center" : ""}`}>
          <span className="h-px w-6 bg-accent" />
          {eyebrow}
          {jp && <span className="font-jp text-muted-foreground/50 tracking-normal normal-case">{jp}</span>}
        </span>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-3 text-base leading-relaxed text-muted-foreground/75">
            {subtitle}
          </p>
        )}
      </div>
    </Reveal>
  );
}
