import { HeroSection } from '@/components/homepage/HeroSection'
import { ToolShowcase } from '@/components/homepage/ToolShowcase'
import { FeaturesSection } from '@/components/homepage/FeaturesSection'
import { TrustedBy } from '@/components/homepage/TrustedBy'
import { TestimonialsSection } from '@/components/homepage/TestimonialsSection'
import { FAQSection } from '@/components/homepage/FAQSection'
import { PricingCards } from '@/components/pricing/PricingCards'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import React from 'react'

// Small reusable fallback component to keep UI consistent
function SectionFallback({ label }: { label: string }) {
  return (
    <div className="py-12 text-center text-sm text-red-600 bg-red-50/40 border border-red-200 rounded-md mx-auto max-w-3xl">
      Failed to load the {label} section. It has been temporarily disabled. Other sections remain available.
    </div>
  )
}

export default function HomePage() {
  return (
    <div>
      <ErrorBoundary fallback={<SectionFallback label="hero" />}>
        <HeroSection />
      </ErrorBoundary>
      <ErrorBoundary fallback={<SectionFallback label="tool showcase" />}>
        <ToolShowcase />
      </ErrorBoundary>
      <ErrorBoundary fallback={<SectionFallback label="trusted by" />}>
        <TrustedBy />
      </ErrorBoundary>
      <ErrorBoundary fallback={<SectionFallback label="features" />}>
        <FeaturesSection />
      </ErrorBoundary>
      <ErrorBoundary fallback={<SectionFallback label="testimonials" />}>
        <TestimonialsSection />
      </ErrorBoundary>
      
      {/* Pricing Preview Section */}
      <section className="py-24 bg-gradient-to-br from-background via-accent/5 to-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display heading-tight text-3xl md:text-4xl font-bold mb-3">Simple, transparent pricing</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start free and upgrade as you grow. No hidden fees.
            </p>
          </div>
          <ErrorBoundary fallback={<div className="text-center text-red-600">Pricing unavailable right now.</div>}>
            <PricingCards currentPlan="free" />
          </ErrorBoundary>
          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link href="/pricing">See full comparison</Link>
            </Button>
          </div>
        </div>
      </section>
      
      <ErrorBoundary fallback={<SectionFallback label="FAQ" />}>
        <FAQSection />
      </ErrorBoundary>
    </div>
  );
}
