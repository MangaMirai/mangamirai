import { SectionHeader } from "./SectionHeader";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Reveal } from "@/components/ui/Reveal";
import {
  IconTarget,
  IconCoin,
  IconGrid,
  IconBadge,
  IconLock,
  IconSpark,
} from "@/components/ui/Icons";

const cards = [
  {
    icon: IconTarget,
    title: "Market Participation",
    body: "Use the token to participate in selected prediction markets when token-enabled markets go live.",
  },
  {
    icon: IconCoin,
    title: "Platform Fee Discounts",
    body: "Token holders may receive reduced platform fees on eligible markets.",
  },
  {
    icon: IconGrid,
    title: "Create Market Credits",
    body: "Use tokens or credits to suggest and create community prediction markets.",
  },
  {
    icon: IconBadge,
    title: "Founder Badge",
    body: "Early token holders can unlock visible profile status and founder badges.",
  },
  {
    icon: IconLock,
    title: "Holder-Only Markets",
    body: "Certain markets can be opened early or exclusively for token holders.",
  },
  {
    icon: IconSpark,
    title: "Community Governance",
    body: "Future token utility can allow holders to vote on featured market categories and community suggestions.",
  },
];

export function TokenUtility() {
  return (
    <section id="token" className="scroll-mt-16 border-b border-foreground bg-muted/40 py-20">
      <div className="container-mm">
        <SectionHeader
          eyebrow="Token utility"
          jp="トークン"
          title="Token Utility, Kept Simple"
          subtitle="The MangaMirai token powers access, participation, market creation, and community status inside the platform."
        />

        <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <RevealItem key={c.title}>
              <div className="group h-full border border-foreground bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-[4px_4px_0_0_rgb(var(--foreground))]">
                <div className="flex h-11 w-11 items-center justify-center border border-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                  <c.icon size={20} />
                </div>
                <h3 className="mt-5 text-base font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground/75">
                  {c.body}
                </p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal delay={0.1}>
          <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-muted-foreground/60">
            Token features will roll out gradually. Availability may depend on
            product, legal, and regional requirements.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
