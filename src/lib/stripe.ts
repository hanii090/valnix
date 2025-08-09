import Stripe from 'stripe'
import type { Currency } from './currency'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  // Omit explicit apiVersion to use the SDK's default compatible version
  typescript: true,
})

// Validate environment variables for Stripe price IDs
function validateStripePrice(envVar: string | undefined, planName: string): string {
  if (!envVar || envVar.includes('replace_me')) {
    console.warn(`Warning: Stripe price ID not configured for ${planName}. Billing functionality will be limited.`)
    return '' // Return empty string for graceful degradation
  }
  return envVar
}

export const PRICING_PLANS = {
  free: {
    name: 'Free',
    price: 0,
    interval: null,
    dailyLimit: 3,
    featuresCount: 2,
    features: [
      '3 AI generations per day',
      'Access to 2 basic tools',
      'Basic business planning',
      'Community support'
    ]
  },
  starter: {
    name: 'Starter',
    price: 9.99,
    yearlyPrice: 99.90,
    interval: 'month',
    dailyLimit: 15,
    featuresCount: 4,
    stripeMonthlyPriceId: validateStripePrice(process.env.STRIPE_STARTER_MONTHLY_PRICE_ID, 'Starter Monthly'),
    stripeYearlyPriceId: validateStripePrice(process.env.STRIPE_STARTER_YEARLY_PRICE_ID, 'Starter Yearly'),
    features: [
      '15 AI generations per day',
      'Access to 4 business tools',
      'PDF export',
      'Email support',
      'Basic templates'
    ]
  },
  pro: {
    name: 'Pro',
    price: 17.99,
    yearlyPrice: 179.90,
    interval: 'month',
    dailyLimit: 50,
    featuresCount: 6,
    stripeMonthlyPriceId: validateStripePrice(process.env.STRIPE_PRO_MONTHLY_PRICE_ID, 'Pro Monthly'),
    stripeYearlyPriceId: validateStripePrice(process.env.STRIPE_PRO_YEARLY_PRICE_ID, 'Pro Yearly'),
    features: [
      '50 AI generations per day',
      'Access to all 6 business tools',
      'Advanced PDF export with branding',
      'Priority support',
      'Advanced templates',
      'Market research & analytics'
    ]
  }
} as const

export type PlanName = keyof typeof PRICING_PLANS

export function getPlanByName(planName: string): typeof PRICING_PLANS[PlanName] | null {
  const plan = PRICING_PLANS[planName.toLowerCase() as PlanName]
  return plan || null
}

export function getDailyLimit(planName: string): number {
  const plan = getPlanByName(planName)
  return plan?.dailyLimit || 1 // Free plan default
}

// Resolve a Stripe Price ID by plan/interval and optional currency suffix
export function resolvePriceId(
  planName: string,
  interval: 'month' | 'year',
  currency?: Currency
): string | null {
  const key = planName.toLowerCase() as PlanName
  const plan = PRICING_PLANS[key]
  if (!plan || !('stripeMonthlyPriceId' in plan)) return null

  const base = interval === 'year' ? plan.stripeYearlyPriceId : plan.stripeMonthlyPriceId
  if (!currency) return base || null

  // Build env var name like STRIPE_STARTER_MONTHLY_PRICE_ID_USD
  const upperPlan = key.toUpperCase()
  const upperInterval = interval === 'year' ? 'YEARLY' : 'MONTHLY'
  const varName = `STRIPE_${upperPlan}_${upperInterval}_PRICE_ID_${currency}`
  const override = process.env[varName]
  if (override && !override.includes('replace_me')) return override
  return base || null
}
