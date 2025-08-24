'use client'

import { useState, useEffect } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { listPlans } from '@/lib/plan'
import { formatAmount } from '@/lib/currency'
import { Check, Star, Zap, Crown, Users, Sparkles, Shield, Rocket, Target, Award, CheckCircle } from 'lucide-react'
import { useAuth } from '@clerk/nextjs'

type Currency = 'USD' | 'EUR' | 'GBP'

interface PricingCardsProps {
  currentPlan?: string
  highlightPlan?: string | undefined
  isUpgradeFlow?: boolean
}

export function PricingCards({ currentPlan = 'free', highlightPlan, isUpgradeFlow = false }: PricingCardsProps) {
  return (
    <ErrorBoundary fallback={<div className="text-red-500">An error occurred loading pricing. Please try again later.</div>}>
      <PricingCardsInner {...{ currentPlan, highlightPlan, isUpgradeFlow }} />
    </ErrorBoundary>
  )
}

function PricingCardsInner({ currentPlan = 'free', highlightPlan, isUpgradeFlow = false }: PricingCardsProps) {
  const { isSignedIn } = useAuth()
  const [interval, setInterval] = useState<'month' | 'year'>('month')
  const [error, setError] = useState<string | null>(null)
  const [currency, setCurrency] = useState<Currency>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('currency')
      if (saved === 'USD' || saved === 'EUR' || saved === 'GBP') return saved
    }
    return 'GBP'
  })
  const [plans, setPlans] = useState<ReturnType<typeof listPlans> | null>(listPlans())
  const [pricingLoading, setPricingLoading] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem('currency', currency)
    } catch (err) {
      console.error('Failed to save currency:', err)
    }
  }, [currency])

  useEffect(() => {
    let active = true
    const fetchPricing = async () => {
      setPricingLoading(true)
      try {
        const res = await fetch('/api/pricing')
        if (!res.ok) throw new Error('Failed to fetch pricing')
        const data = await res.json()
        if (active && data?.plans) setPlans(data.plans)
      } catch (err) {
        console.error('Pricing fetch error:', err)
        if (active) setError('Using fallback pricing; live pricing unavailable.')
      } finally {
        if (active) setPricingLoading(false)
      }
    }
    fetchPricing().catch((err) => {
      console.error('Pricing fetch threw:', err)
      setError('Using fallback pricing; live pricing unavailable.')
      setPricingLoading(false)
    })
    return () => {
      active = false
    }
  }, [currency])

  const handleUpgrade = async (planId: string) => {
    if (!isSignedIn) {
      // Redirect to sign in
      window.location.href = '/sign-in?redirect=/pricing'
      return
    }

    setCheckoutLoading(planId)
    setError(null)
    
    try {
      console.log('Starting checkout for plan:', { planId, interval })
      
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, interval })
      })

      const responseData = await res.json()

      if (!res.ok) {
        console.error('Checkout API error:', { status: res.status, data: responseData })
        throw new Error(responseData.error || `HTTP ${res.status}: ${responseData.details || 'Unknown error'}`)
      }

      const { url, sessionId } = responseData
      console.log('Checkout successful:', { sessionId, url })
      
      if (url) {
        // Store checkout session info in localStorage for debugging
        try {
          localStorage.setItem('lastCheckout', JSON.stringify({
            planId,
            interval,
            sessionId,
            timestamp: new Date().toISOString()
          }))
        } catch (e) {
          console.warn('Failed to store checkout info:', e)
        }
        
        window.location.href = url
      } else {
        throw new Error('No checkout URL received from server')
      }
    } catch (err) {
      console.error('Checkout error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to start checkout'
      setError(errorMessage)
      
      // Provide more specific error guidance
      if (errorMessage.includes('Stripe not configured')) {
        setError('Payment system temporarily unavailable. Please try again later or contact support.')
      } else if (errorMessage.includes('Invalid price configuration')) {
        setError('Plan configuration error. Please try again or contact support.')
      } else if (errorMessage.includes('Unauthorized')) {
        setError('Please sign in again to continue with checkout.')
        // Redirect to sign in
        setTimeout(() => {
          window.location.href = '/sign-in?redirect=/pricing'
        }, 2000)
      }
    } finally {
      setCheckoutLoading(null)
    }
  }

  const getYearlyDiscount = (monthlyPrice: number, yearlyPrice: number) => {
    const yearlyMonthly = yearlyPrice / 12
    const discount = ((monthlyPrice - yearlyMonthly) / monthlyPrice) * 100
    return Math.round(discount)
  }

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'free': return <Zap className="w-6 h-6" />
      case 'starter': return <Users className="w-6 h-6" />
      case 'pro': return <Star className="w-6 h-6" />
      case 'business': return <Crown className="w-6 h-6" />
      default: return <Zap className="w-6 h-6" />
    }
  }

  const getPlanBadge = (planId: string) => {
    switch (planId) {
      case 'free': return { icon: <Zap className="w-3 h-3" />, text: 'Free', color: 'from-slate-500 to-slate-600' }
      case 'starter': return { icon: <Users className="w-3 h-3" />, text: 'Starter', color: 'from-blue-500 to-blue-600' }
      case 'pro': return { icon: <Star className="w-3 h-3" />, text: 'Pro', color: 'from-purple-500 to-purple-600' }
      case 'business': return { icon: <Crown className="w-3 h-3" />, text: 'Business', color: 'from-amber-500 to-amber-600' }
      default: return { icon: <Zap className="w-3 h-3" />, text: 'Free', color: 'from-slate-500 to-slate-600' }
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <Tabs value={interval} onValueChange={(value) => setInterval(value as 'month' | 'year')}>
          <TabsList className="grid w-fit mx-auto grid-cols-2">
            <TabsTrigger value="month">Monthly</TabsTrigger>
            <TabsTrigger value="year">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="inline-flex items-center gap-2 text-sm mt-3">
          <span className="text-muted-foreground">Currency:</span>
          <select
            className="border rounded-md px-2 py-1"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
          >
            <option value="GBP">GBP</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="text-center text-red-600 text-sm bg-red-50 p-4 rounded-lg border border-red-200 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4" />
            <span className="font-semibold">Checkout Error</span>
          </div>
          <p className="text-red-700">{error}</p>
          {error.includes('temporarily unavailable') && (
            <p className="text-xs text-red-600 mt-2">
              This is usually a temporary issue. Please try again in a few minutes.
            </p>
          )}
        </div>
      )}

      {pricingLoading ? (
        <div className="text-center py-10 text-sm text-muted-foreground">Loading pricing...</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans?.map((plan) => {
            const key = plan.id
            const isCurrentPlan = currentPlan.toLowerCase() === key
            const isPaid = key !== 'free'
            const isHighlighted = highlightPlan === key || (!highlightPlan && key === 'pro')
            const isRecommended = isUpgradeFlow ? isHighlighted : key === 'pro'

            const price = isPaid
              ? (interval === 'year' ? (plan.yearlyPrice || plan.monthlyPrice * 12) : plan.monthlyPrice)
              : 0
            const yearlyDiscount = isPaid && interval === 'year' && plan.yearlyPrice
              ? getYearlyDiscount(plan.monthlyPrice, plan.yearlyPrice)
              : 0
            const formatPriceLocal = (amount?: number) => formatAmount(amount || 0, currency)

            return (
                          <Card
              key={key}
              className={`group p-8 relative transition-all duration-500 hover:-translate-y-2 ${
                isRecommended ? 'ring-2 ring-primary/60 scale-105 shadow-2xl bg-gradient-to-br from-primary/5 to-primary/10' : 'shadow-lg hover:shadow-xl'
              } ${
                isCurrentPlan ? 'bg-primary/10 border-primary/40' : ''
              } ${
                isHighlighted && !isCurrentPlan ? 'border-primary/50 bg-primary/5' : ''
              } border-0 backdrop-blur-sm`}
            >
              {isRecommended && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-primary to-primary/80 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                    <Sparkles className="w-4 h-4 mr-2" />
                    {isUpgradeFlow && highlightPlan === key ? 'Recommended' : 'Most Popular'}
                  </Badge>
                </div>
              )}

                <div className="space-y-6">
                  {/* Header */}
                  <div className="text-center">
                    <div className={`w-20 h-20 bg-gradient-to-br ${getPlanBadge(plan.id).color} rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                      {getPlanIcon(plan.id)}
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <div className="mt-3">
                      {price === 0 ? (
                        <span className="text-4xl font-bold bg-gradient-to-r from-slate-600 to-slate-800 bg-clip-text text-transparent">Free</span>
                      ) : (
                        <div className="flex items-baseline justify-center">
                          <span className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">{formatPriceLocal(price)}</span>
                          <span className="text-muted-foreground ml-1 text-lg">
                            /{interval === 'year' ? 'year' : 'month'}
                          </span>
                        </div>
                      )}
                      {interval === 'year' && isPaid && yearlyDiscount > 0 && (
                        <div className="p-3 bg-green-50 rounded-xl mt-2">
                          <p className="text-sm font-semibold text-green-800">
                            💰 Save {yearlyDiscount}% yearly
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Usage */}
                  <div className="text-center p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Zap className="w-5 h-5 text-primary" />
                      <span className="text-lg font-bold text-primary">
                        {plan.quota.generationsPerDay === Infinity ? '∞' : plan.quota.generationsPerDay}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-muted-foreground">
                      AI generations per day
                    </div>
                  </div>

                  {/* Highlights */}
                  {plan.highlights && plan.highlights.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        Highlights
                      </h4>
                      {plan.highlights.map((highlight, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="w-2 h-2 bg-gradient-to-r from-primary to-primary/60 rounded-full"></div>
                          <span className="text-sm font-medium">{highlight}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Features */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Features
                    </h4>
                    <ul className="space-y-2">
                      {plan.features.map((feature: string, index: number) => (
                        <li key={index} className="flex items-start gap-3 p-2 hover:bg-muted/30 rounded-lg transition-colors">
                          <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <div className="pt-4">
                    {isCurrentPlan && (
                      <Button className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white border-0 shadow-lg" disabled>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Current Plan
                      </Button>
                    )}
                    {!isCurrentPlan && !isPaid && (
                      <Button 
                        className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1" 
                        onClick={() => window.location.href = '/sign-up'}
                      >
                        <Rocket className="w-4 h-4 mr-2" />
                        Get Started Free
                      </Button>
                    )}
                    {!isCurrentPlan && isPaid && (
                      <Button 
                        className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1" 
                        onClick={() => handleUpgrade(key)}
                        disabled={checkoutLoading === key}
                      >
                        {checkoutLoading === key ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                            Loading...
                          </>
                        ) : (
                          <>
                            <Target className="w-4 h-4 mr-2" />
                            Upgrade to {plan.name}
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <div className="text-center space-y-4">
        <div className="text-sm text-muted-foreground">
          <p>✨ No trials • Simple monthly or yearly pricing • Cancel anytime</p>
          <p className="mt-1">🔒 Secure payments powered by Stripe • 30-day money-back guarantee</p>
        </div>
        
        <div className="flex justify-center gap-6 text-xs text-muted-foreground">
          <span>✓ Instant access</span>
          <span>✓ No setup fees</span>
          <span>✓ 24/7 support</span>
        </div>
      </div>
    </div>
  )
}

