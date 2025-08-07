import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/homepage/HeroSection';
import { ToolShowcase } from '@/components/homepage/ToolShowcase';
import { FeaturesSection } from '@/components/homepage/FeaturesSection';
import { TestimonialsSection } from '@/components/homepage/TestimonialsSection';
import { FAQSection } from '@/components/homepage/FAQSection';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <ToolShowcase />
        <FeaturesSection />
        <TestimonialsSection />
        
        {/* Simple Pricing CTA Section instead of full pricing */}
        <section className="py-24 bg-gradient-to-br from-background via-accent/5 to-background">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Transform Your Business Ideas?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of entrepreneurs using AI to build better businesses. 
              Start with our free plan or explore our affordable pricing options.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <Link href="/auth/sign-up">Start Free Today</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/pricing">View Pricing Plans</Link>
              </Button>
            </div>
          </div>
        </section>
        
        <FAQSection />
      </main>
      <Footer />
    </>
  );
}
