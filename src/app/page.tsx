import { HeroSection } from '@/components/homepage/HeroSection';
import { ToolShowcase } from '@/components/homepage/ToolShowcase';
import { FeaturesSection } from '@/components/homepage/FeaturesSection';
import { TrustedBy } from '@/components/homepage/TrustedBy';
import { TestimonialsSection } from '@/components/homepage/TestimonialsSection';
import { FAQSection } from '@/components/homepage/FAQSection';
import { PricingCards } from '@/components/pricing/PricingCards';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <ToolShowcase />
  <TrustedBy />
      <FeaturesSection />
      <TestimonialsSection />
      
      {/* Pricing Preview Section */}
      <section className="py-24 bg-gradient-to-br from-background via-accent/5 to-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display heading-tight text-3xl md:text-4xl font-bold mb-3">Simple, transparent pricing</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start free and upgrade as you grow. No hidden fees.
            </p>
          </div>
          <PricingCards currentPlan="free" />
          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link href="/pricing">See full comparison</Link>
            </Button>
          </div>
        </div>
      </section>
      
      <FAQSection />
    </div>
  );
}
