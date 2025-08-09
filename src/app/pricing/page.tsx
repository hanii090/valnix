import type { Metadata } from 'next'
import { currentUser } from '@clerk/nextjs/server'
import { SignedOut, SignInButton } from '@clerk/nextjs'
import { PricingCards } from '@/components/pricing/PricingCards'
import { supabase } from '@/lib/supabase'

export default async function PricingPage({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await currentUser()
  const params = (await searchParams) || {}
  const upgradeIntent = params['upgrade'] === '1'
  const redirectUrl = typeof params['redirect_url'] === 'string' ? params['redirect_url'] : undefined
  let currentPlan = 'free'

  // Get user's current plan if authenticated
  if (user) {
    try {
      const { data: subscription } = await supabase
        .from('subscription')
        .select('plan_name')
        .eq('user_id', user.id)
        .single()
      
      if (subscription) {
        currentPlan = subscription.plan_name.toLowerCase()
      }
    } catch (error) {
      console.error('Error fetching subscription:', error)
    }
  }

  return (
  <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {upgradeIntent && (
            <div className="mb-6 p-4 rounded-lg border bg-amber-50/60 border-amber-200 text-amber-800">
              <p className="text-sm">
                This feature requires a paid plan. Choose a plan below to continue.
                {redirectUrl ? (
                  <span className="ml-1 text-amber-700">We&apos;ll bring you back to {redirectUrl} after checkout.</span>
                ) : null}
              </p>
            </div>
          )}
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Choose Your Plan
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Unlock the full potential of AI-powered business planning. 
              Start free and upgrade as you grow.
            </p>
            <SignedOut>
              <div className="mt-4">
                <SignInButton>
                  <span className="underline text-sm">Sign in</span>
                </SignInButton>
                <span className="text-sm text-muted-foreground ml-2">for personalized pricing</span>
              </div>
            </SignedOut>
          </div>

          {/* Pricing Cards */}
          <PricingCards currentPlan={currentPlan} />

          {/* FAQ Section */}
          <div className="mt-20">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-muted-foreground">
                Everything you need to know about our pricing and plans.
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-8">
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="font-semibold text-foreground mb-2">
                  What happens when I reach my daily limit?
                </h3>
                <p className="text-muted-foreground">
                  You&apos;ll be prompted to upgrade your plan or wait until the next day when your limit resets. 
                  You can still access your previous analyses and export them to PDF.
                </p>
              </div>

              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="font-semibold text-foreground mb-2">
                  Can I change my plan at any time?
                </h3>
                <p className="text-muted-foreground">
                  Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, 
                  and we&apos;ll prorate any billing adjustments.
                </p>
              </div>

              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="font-semibold text-foreground mb-2">
                  Do you offer refunds?
                </h3>
                <p className="text-muted-foreground">
                  We offer a 14-day money-back guarantee on all paid plans. If you&apos;re not satisfied, 
                  contact our support team for a full refund.
                </p>
              </div>

              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="font-semibold text-foreground mb-2">
                  What payment methods do you accept?
                </h3>
                <p className="text-muted-foreground">
                  We accept all major credit cards (Visa, Mastercard, American Express) through Stripe. 
                  Annual plans can also be paid via bank transfer for enterprise customers.
                </p>
              </div>

              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="font-semibold text-foreground mb-2">
                  Is my data secure?
                </h3>
                <p className="text-muted-foreground">
                  Absolutely. We use enterprise-grade security with end-to-end encryption. 
                  Your business plans and data are never shared with third parties and are stored securely in our SOC 2 compliant infrastructure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
  )
}

export const metadata: Metadata = {
  title: 'Pricing | Valnix',
  description: 'Simple, transparent pricing for AI-powered business planning. Start free and upgrade as you grow.',
  openGraph: {
    title: 'Valnix Pricing',
    description: 'Simple, transparent pricing for AI-powered business planning.',
    url: (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/pricing',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Valnix Pricing',
    description: 'Simple, transparent pricing for AI-powered business planning.'
  }
}
