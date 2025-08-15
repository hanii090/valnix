import { PLAN_LIMITS } from './constants'

// Raw plan metadata shared across client and server (single source of truth + clerk extras)
const RAW_PLANS = {
  free: {
    name: PLAN_LIMITS.free.name,
    price: PLAN_LIMITS.free.price,
    interval: null,
    dailyLimit: PLAN_LIMITS.free.dailyLimit,
    featuresCount: PLAN_LIMITS.free.features.length,
    features: PLAN_LIMITS.free.features,
  },
  starter: {
    name: PLAN_LIMITS.starter.name,
    price: PLAN_LIMITS.starter.price,
    yearlyPrice: 99.90,
    interval: 'month' as const,
    dailyLimit: PLAN_LIMITS.starter.dailyLimit,
    featuresCount: PLAN_LIMITS.starter.features.length,
    features: PLAN_LIMITS.starter.features,
    clerkPlanId: process.env.NEXT_PUBLIC_CLERK_STARTER_PLAN_ID || ''
  },
  pro: {
    name: PLAN_LIMITS.pro.name,
    price: PLAN_LIMITS.pro.price,
    yearlyPrice: 179.90,
    interval: 'month' as const,
    dailyLimit: PLAN_LIMITS.pro.dailyLimit,
    featuresCount: PLAN_LIMITS.pro.features.length,
    features: PLAN_LIMITS.pro.features,
    clerkPlanId: process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_ID || ''
  }
} as const

export type PlanName = keyof typeof RAW_PLANS

// Client-safe plans without Stripe price IDs
export const PRICING_PLANS = RAW_PLANS

export function getPlanByName(planName: string) {
  const normalized = planName.toLowerCase()
  // Backward compatibility mapping
  const legacyMap: Record<string, PlanName> = {
    business: 'pro',
    plus: 'pro'
  }
  const key = (legacyMap[normalized] || normalized) as PlanName
  return PRICING_PLANS[key] || null
}

export function getDailyLimit(planName: string): number {
  const plan = getPlanByName(planName)
  return plan?.dailyLimit ?? 1
}
