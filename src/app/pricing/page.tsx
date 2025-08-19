import type { Metadata } from 'next'
import { PricingCards } from '@/components/pricing/PricingCards'

export const metadata: Metadata = {
  title: 'Pricing Plans | Valnix',
  description: 'Choose the perfect plan for your business needs. Start free and upgrade as you grow.',
  openGraph: {
    title: 'Pricing Plans | Valnix',
    description: 'AI-powered business planning tools for every stage of growth',
  }
}

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Choose Your Plan</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Unlock the full potential of AI-powered business planning. Start free and upgrade as you grow.
          </p>
        </div>
        <PricingCards currentPlan="free" />
      </div>
    </main>
  )
}
