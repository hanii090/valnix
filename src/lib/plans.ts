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
    ],
    clerkPlanId: process.env.NEXT_PUBLIC_CLERK_STARTER_PLAN_ID || ''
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
    ],
    clerkPlanId: process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_ID || ''
  }
} as const

export type PlanName = keyof typeof RAW_PLANS

// Client-safe plans without Stripe price IDs
export const PRICING_PLANS = RAW_PLANS

export function getPlanByName(planName: string) {
  const key = planName.toLowerCase() as PlanName
  return PRICING_PLANS[key] || null
}

export function getDailyLimit(planName: string): number {
  const plan = getPlanByName(planName)
  return plan?.dailyLimit ?? 1
}
