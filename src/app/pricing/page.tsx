import type { Metadata } from 'next'
import { currentUser } from '@clerk/nextjs/server'
import { SignedOut, SignInButton } from '@clerk/nextjs'
import { PricingCards } from '@/components/pricing/PricingCards'
import { PricingUpgradeBanner } from '@/components/pricing/PricingUpgradeBanner'
import { PricingStatusToaster } from '@/components/pricing/PricingStatusToaster'
import { PlanStatusCard } from '@/components/pricing/PlanStatusCard'
import { supabase } from '@/lib/supabase'
import { ManageBillingButton } from '@/components/pricing/ManageBillingButton'
import { Suspense } from 'react'
import { UpgradeButtons } from '@/components/billing/UpgradeButtons'

export const metadata: Metadata = {
  title: 'Pricing Plans | Valnix',
  description: 'Choose the perfect plan for your business needs. Start free and upgrade as you grow.',
  openGraph: {
    title: 'Pricing Plans | Valnix',
    description: 'AI-powered business planning tools for every stage of growth',
  }
}

export default async function PricingPage({ 
  searchParams 
}: { 
  searchParams?: Promise<{ upgrade?: string; plan?: string; redirect_url?: string }> 
}) {
  const user = await currentUser()
  let currentPlan = 'free'
  const params = await searchParams
  const isUpgradeFlow = params?.upgrade === '1'
  const suggestedPlan = params?.plan
  const redirectUrl = params?.redirect_url

  // Get user's current plan if authenticated
  if (user) {
    try {
      const { data: subscription } = await supabase
        .from('subscription')
        .select('plan_name')
        .eq('user_id', user.id)
        .single()
      
      if (subscription) {
        const raw = subscription.plan_name.toLowerCase()
        if (raw === 'starter') currentPlan = 'pro'
        else if (raw === 'business') currentPlan = 'plus'
        else currentPlan = raw
      }
    } catch (error) {
      console.error('Error fetching subscription:', error)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        {/* Upgrade Banner */}
        <PricingUpgradeBanner />
        <PricingStatusToaster />

        {/* Current Plan Status for authenticated users */}
        {user && (
          <div className="mb-8 space-y-4">
            <Suspense fallback={
              <div className="h-32 bg-muted/10 rounded-xl animate-pulse"></div>
            }>
              <PlanStatusCard compact={false} showUpgradeButton={false} />
            </Suspense>
            <div>
              <ManageBillingButton />
            </div>
          </div>
        )}

        {/* Upgrade Flow Header */}
        {isUpgradeFlow && (
          <div className="text-center mb-8 p-6 bg-gradient-to-r from-brand/10 to-brand/5 rounded-xl border border-brand/20">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {suggestedPlan ? `Upgrade to ${suggestedPlan.charAt(0).toUpperCase() + suggestedPlan.slice(1)}` : 'Unlock More Features'}
            </h1>
            <p className="text-muted-foreground text-lg">
              {suggestedPlan === 'pro' && 'Access 4 powerful business tools with increased daily limits'}
              {suggestedPlan === 'plus' && 'Get unlimited access to all 6 premium business tools'}
              {!suggestedPlan && 'Choose the plan that fits your business needs and unlock your full potential'}
            </p>
            {redirectUrl && (
              <p className="text-sm text-brand mt-2">
                You&apos;ll be redirected back to continue after upgrading
              </p>
            )}
          </div>
        )}

        {/* Standard Header */}
        {!isUpgradeFlow && (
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
        )}

        {/* Pricing Cards */}
        <PricingCards
          currentPlan={currentPlan}
          {...(suggestedPlan ? { highlightPlan: suggestedPlan } : {})}
          isUpgradeFlow={isUpgradeFlow}
        />

        <div className="mt-8">
          <UpgradeButtons />
        </div>

        {/* Value Proposition for Upgrade Flow */}
        {isUpgradeFlow && (
          <div className="mt-16 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-8">
              Why Upgrade?
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="p-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🚀</span>
                </div>
                <h3 className="font-semibold mb-2">Scale Your Business</h3>
                <p className="text-sm text-muted-foreground">
                  Advanced tools to analyze competitors, validate markets, and build compelling pitches
                </p>
              </div>
              
              <div className="p-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚡</span>
                </div>
                <h3 className="font-semibold mb-2">Unlimited Potential</h3>
                <p className="text-sm text-muted-foreground">
                  No daily limits means you can generate as many analyses and plans as you need
                </p>
              </div>
              
              <div className="p-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <h3 className="font-semibold mb-2">Professional Output</h3>
                <p className="text-sm text-muted-foreground">
                  Export to PDF, get priority support, and access advanced analytics
                </p>
              </div>
            </div>
          </div>
        )}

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
                  We accept major payment methods securely via our billing provider. Annual plans qualify for a discount.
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
