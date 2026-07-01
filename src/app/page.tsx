import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/landing/Hero";
import { LivePredictions } from "@/components/landing/LivePredictions";
import { DashboardPreview } from "@/components/landing/DashboardPreview";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { MangaPulseSection } from "@/components/landing/MangaPulseSection";
import { TokenUtility } from "@/components/landing/TokenUtility";
import { HowMarketsWork } from "@/components/landing/HowMarketsWork";
import { FAQ } from "@/components/landing/FAQ";
import { FinalCTA } from "@/components/landing/FinalCTA";

export default function HomePage() {
  return (
    <>
      <PublicHeader />
      <main>
        <Hero />
        <LivePredictions />
        <DashboardPreview />
        <HowItWorks />
        <HowMarketsWork />
        <MangaPulseSection />
        <TokenUtility />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
