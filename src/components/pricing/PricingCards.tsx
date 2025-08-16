'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PRICING_PLANS } from '@/lib/pricingPlans'
import { formatAmount } from '@/lib/currency'
import { Check } from 'lucide-react'
import { ClerkUpgradeButton } from '@/components/pricing/ClerkUpgradeButton'


type Currency = 'USD' | 'EUR' | 'GBP'

interface PricingCardsProps {
  currentPlan?: string
  highlightPlan?: string
  isUpgradeFlow?: boolean
}

export function PricingCards({ currentPlan = 'free', highlightPlan, isUpgradeFlow = false }: PricingCardsProps) {
  const [interval, setInterval] = useState<'month' | 'year'>('month')
  const [error, setError] = useState<string | null>(null)
  const [currency, setCurrency] = useState<Currency>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('currency')
      if (saved === 'USD' || saved === 'EUR' || saved === 'GBP') return saved
    }
    return 'GBP'
  })
  const [plans, setPlans] = useState<typeof PRICING_PLANS | null>(PRICING_PLANS)
  const [pricingLoading, setPricingLoading] = useState(false)
  // Toast no longer needed directly here after ClerkUpgradeButton introduction

  // Persist currency selection
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem('currency', currency)
    } catch (err) {
      console.error('Failed to save currency:', err)
    }
  }, [currency])

  // Fetch pricing dynamically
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
      // In case fetchPricing throws synchronously
      console.error('Pricing fetch threw:', err)
  setError('Using fallback pricing; live pricing unavailable.')
  setPricingLoading(false)
    })
    return () => {
      active = false
    }
  }, [currency])

  const getYearlyDiscount = (monthlyPrice: number, yearlyPrice: number) => {
    const yearlyMonthly = yearlyPrice / 12
    const discount = ((monthlyPrice - yearlyMonthly) / monthlyPrice) * 100
    return Math.round(discount)
  }

  return (
    <div className="space-y-6">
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
        <div className="text-center text-red-600 text-sm bg-red-50 p-3 rounded-lg">
          {error}
        </div>
      )}

      {pricingLoading ? (
        <div className="text-center py-10 text-sm text-muted-foreground">Loading pricing...</div>
      ) : (
      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {Object.entries(plans || PRICING_PLANS).map(([key, plan]) => {
          const isCurrentPlan = currentPlan.toLowerCase() === key
          const isPaid = key === 'starter' || key === 'pro'
          const isHighlighted = highlightPlan === key || (!highlightPlan && key === 'pro')
          const isRecommended = isUpgradeFlow ? isHighlighted : key === 'pro'
          
          const price = isPaid
            ? (interval === 'year' ? ((plans || PRICING_PLANS)[key as 'starter' | 'pro'].yearlyPrice || (plans || PRICING_PLANS)[key as 'starter' | 'pro'].price * 12) : (plans || PRICING_PLANS)[key as 'starter' | 'pro'].price)
            : (plans || PRICING_PLANS).free.price
          const yearlyDiscount = isPaid && interval === 'year'
            ? (() => {
                const planDef = (plans || PRICING_PLANS)[key as 'starter' | 'pro']
                if (!planDef.yearlyPrice) return 0
                return getYearlyDiscount(planDef.price, planDef.yearlyPrice)
              })()
            : 0
          const formatPriceLocal = (amount?: number) => formatAmount(amount || 0, currency)

          return (
            <Card 
              key={key} 
              className={`p-6 relative transition-all hover:-translate-y-0.5 duration-200 ${
                isRecommended ? 'ring-2 ring-[color:var(--color-brand)]/60 scale-105' : ''
              } ${
                isCurrentPlan ? 'bg-[color:var(--color-brand)]/10 border-[color:var(--color-brand)]/40' : ''
              } ${
                isHighlighted && !isCurrentPlan ? 'border-[color:var(--color-brand)]/50 bg-[color:var(--color-brand)]/5' : ''
              }`}
            >
              {isRecommended && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-[color:var(--color-brand)] text-black px-3 py-1 rounded-full text-xs font-medium">
                    {isUpgradeFlow && highlightPlan === key ? 'Recommended' : 'Most Popular'}
                  </span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <div className="mt-2">
          {price === 0 ? (
                      <span className="text-2xl font-bold">Free</span>
                    ) : (
                      <div className="flex items-baseline">
            <span className="text-2xl font-bold">{formatPriceLocal(price as number)}</span>
                        <span className="text-gray-500 ml-1">
                          /{interval === 'year' ? 'year' : 'month'}
                        </span>
                      </div>
                    )}
                    {interval === 'year' && isPaid && yearlyDiscount > 0 && (
                      <div className="text-sm text-green-600 font-medium">
                        Save {yearlyDiscount}% yearly
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">
                    {plan.dailyLimit === Infinity ? 'Unlimited' : plan.dailyLimit} analyses per day
                  </div>
                </div>

                <ul className="space-y-2 text-sm">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {isCurrentPlan && (
                  <Button className="w-full" disabled>Current Plan</Button>
                )}
                {!isCurrentPlan && !isPaid && (
                  <Button className="w-full" variant="outline">Get Started</Button>
                )}
                {!isCurrentPlan && isPaid && (
                  // Hide upgrade if clerkPlanId missing (plan misconfiguration)
                  (plan as { clerkPlanId?: string }).clerkPlanId ? (
                    <ClerkUpgradeButton
                      clerkPlanId={(plan as { clerkPlanId?: string }).clerkPlanId}
                      targetLabel="Upgrade"
                      variant={key === 'pro' ? 'default' : 'outline'}
                      className="w-full"
                    />
                  ) : (
                    <Button className="w-full" variant="outline" disabled title="Plan not configured">Unavailable</Button>
                  )
                )}

                {isCurrentPlan && currentPlan !== 'free' && (
                  <p className="text-xs text-center text-gray-500">
                    Your current plan
                  </p>
                )}
              </div>
            </Card>
          )
        })}
      </div>
      )}

      <div className="text-center text-sm text-gray-600">
        <p>No trials • Simple monthly or yearly billing • Cancel anytime</p>
      </div>
    </div>
  )
}
