import { FeaturedPackagesSection } from "@/components/home/FeaturedPackagesSection";
import { HeroSection } from "@/components/home/HeroSection";

export default function HomePage() {
  return (
    <main className="flex-1">
      <HeroSection />
      <FeaturedPackagesSection />
    </main>
  );
}
