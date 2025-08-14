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
  pro: {
    name: PLAN_LIMITS.pro.name,
    price: PLAN_LIMITS.pro.price,
    yearlyPrice: 99.90,
    interval: 'month' as const,
    dailyLimit: PLAN_LIMITS.pro.dailyLimit,
    featuresCount: PLAN_LIMITS.pro.features.length,
    features: PLAN_LIMITS.pro.features,
    clerkPlanId: process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_ID || '' // mid-tier clerk plan id
  },
  plus: {
    name: PLAN_LIMITS.plus.name,
    price: PLAN_LIMITS.plus.price,
    yearlyPrice: 179.90,
    interval: 'month' as const,
    dailyLimit: PLAN_LIMITS.plus.dailyLimit,
    featuresCount: PLAN_LIMITS.plus.features.length,
    features: PLAN_LIMITS.plus.features,
    clerkPlanId: process.env.NEXT_PUBLIC_CLERK_PLUS_PLAN_ID || '' // top-tier clerk plan id
  }
} as const

export type PlanName = keyof typeof RAW_PLANS

// Client-safe plans without Stripe price IDs
export const PRICING_PLANS = RAW_PLANS

export function getPlanByName(planName: string) {
  const normalized = planName.toLowerCase()
  // Backward compatibility mapping
  const legacyMap: Record<string, PlanName> = {
    starter: 'pro', // legacy 'Starter' now 'Pro'
    business: 'plus', // if any 'Business' rows exist map to 'Plus'
  }
  const key = (legacyMap[normalized] || normalized) as PlanName
  return PRICING_PLANS[key] || null
}

export function getDailyLimit(planName: string): number {
  const plan = getPlanByName(planName)
  return plan?.dailyLimit ?? 1
}
