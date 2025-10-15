import { HeroSection } from "@/components/ui/hero-section-1";
import { Footer } from "@/components/ui/footer-section";
import { Features } from "@/components/ui/features-5";

export default function Home() {
  return (
    <div className="relative flex min-h-svh flex-col">
      <HeroSection />
      <Features />
      <Footer />
    </div>
  );
}
