import { FeaturedPackagesSection } from "@/components/home/FeaturedPackagesSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { PartnerCtaSection } from "@/components/home/PartnerCtaSection";
import { PopularCategoriesSection } from "@/components/home/PopularCategoriesSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";

export default function HomePage() {
  return (
    <main className="flex-1 scroll-smooth">
      <HeroSection />
      <PopularCategoriesSection />
      <FeaturedPackagesSection />
      <HowItWorksSection />
      <WhyChooseSection />
      <TestimonialsSection />
      <PartnerCtaSection />
    </main>
  );
}
