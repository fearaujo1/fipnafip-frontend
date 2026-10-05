import { DifferentialsSection } from "@/components/landing/differentials-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SecuritySection } from "@/components/landing/security-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HowItWorks />
      <DifferentialsSection />
      <SecuritySection />
    </>
  );
}