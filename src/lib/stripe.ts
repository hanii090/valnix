import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-07-30.basil',
  typescript: true,
})

export const PRICING_PLANS = {
  free: {
    name: 'Free',
    price: 0,
    interval: null,
    dailyLimit: 5,
    features: [
      '5 AI analyses per day',
      'Basic business planning tools',
      'Export to PDF',
      'Community support'
    ]
  },
  starter: {
    name: 'Starter',
    price: 10,
    yearlyPrice: 96,
    interval: 'month',
    dailyLimit: 25,
    stripeMonthlyPriceId: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID!,
    stripeYearlyPriceId: process.env.STRIPE_STARTER_YEARLY_PRICE_ID!,
    features: [
      '25 AI analyses per day',
      'All business planning tools',
      'PDF export with branding',
      'Email support',
      'Plan gallery publishing'
    ]
  },
  pro: {
    name: 'Pro',
    price: 29,
    yearlyPrice: 278.40,
    interval: 'month',
    dailyLimit: 100,
    stripeMonthlyPriceId: process.env.STRIPE_PRO_MONTHLY_PRICE_ID!,
    stripeYearlyPriceId: process.env.STRIPE_PRO_YEARLY_PRICE_ID!,
    features: [
      '100 AI analyses per day',
      'Priority AI processing',
      'Advanced export options',
      'Priority support',
      'Custom branding',
      'API access'
    ]
  },
  business: {
    name: 'Business',
    price: 79,
    yearlyPrice: 758.40,
    interval: 'month',
    dailyLimit: Infinity,
    stripeMonthlyPriceId: process.env.STRIPE_BUSINESS_MONTHLY_PRICE_ID!,
    stripeYearlyPriceId: process.env.STRIPE_BUSINESS_YEARLY_PRICE_ID!,
    features: [
      'Unlimited AI analyses',
      'White-label solution',
      'Custom integrations',
      'Dedicated account manager',
      'Custom AI training',
      'SLA guarantee'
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
  return plan?.dailyLimit || 5
}
