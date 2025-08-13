import type { Currency } from './currency'

// Raw plan metadata shared across client and server
const RAW_PLANS = {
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

export type PlanName = keyof typeof RAW_PLANS

// Client-safe plans without Stripe price IDs
export const PRICING_PLANS = RAW_PLANS

// Helper to validate Stripe price IDs and warn if missing
function validateStripePrice(envVar: string | undefined, planName: string): string {
  if (!envVar || envVar.includes('replace_me')) {
    console.warn(`Warning: Stripe price ID not configured for ${planName}. Billing functionality will be limited.`)
    return ''
  }
  return envVar
}

// Stripe-specific plans including price IDs derived from environment
export const STRIPE_PLANS = {
  free: RAW_PLANS.free,
  starter: {
    ...RAW_PLANS.starter,
    stripeMonthlyPriceId: validateStripePrice(process.env.STRIPE_STARTER_MONTHLY_PRICE_ID, 'Starter Monthly'),
    stripeYearlyPriceId: validateStripePrice(process.env.STRIPE_STARTER_YEARLY_PRICE_ID, 'Starter Yearly'),
  },
  pro: {
    ...RAW_PLANS.pro,
    stripeMonthlyPriceId: validateStripePrice(process.env.STRIPE_PRO_MONTHLY_PRICE_ID, 'Pro Monthly'),
    stripeYearlyPriceId: validateStripePrice(process.env.STRIPE_PRO_YEARLY_PRICE_ID, 'Pro Yearly'),
  }
} as const

export function getPlanByName(planName: string) {
  const key = planName.toLowerCase() as PlanName
  return STRIPE_PLANS[key] || null
}

export function getDailyLimit(planName: string): number {
  const plan = getPlanByName(planName)
  return plan?.dailyLimit ?? 1
}

// Resolve a Stripe Price ID by plan/interval and optional currency suffix
export function resolvePriceId(
  planName: string,
  interval: 'month' | 'year',
  currency?: Currency
): string | null {
  const key = planName.toLowerCase() as PlanName
  const plan = STRIPE_PLANS[key]
  if (!plan || !('stripeMonthlyPriceId' in plan)) return null

  const base = interval === 'year' ? plan.stripeYearlyPriceId : plan.stripeMonthlyPriceId
  if (!currency) return base || null

  const upperPlan = key.toUpperCase()
  const upperInterval = interval === 'year' ? 'YEARLY' : 'MONTHLY'
  const varName = `STRIPE_${upperPlan}_${upperInterval}_PRICE_ID_${currency}`
  const override = process.env[varName]
  if (override && !override.includes('replace_me')) return override
  return base || null
}
