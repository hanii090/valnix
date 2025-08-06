import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/homepage/HeroSection';
import { ToolShowcase } from '@/components/homepage/ToolShowcase';
import { FeaturesSection } from '@/components/homepage/FeaturesSection';
import { PricingSection } from '@/components/homepage/PricingSection';
import { TestimonialsSection } from '@/components/homepage/TestimonialsSection';
import { FAQSection } from '@/components/homepage/FAQSection';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <ToolShowcase />
        <FeaturesSection />
        <TestimonialsSection />
        <PricingSection />
        <FAQSection />
      </main>
      <Footer />
    </>
  );
}
