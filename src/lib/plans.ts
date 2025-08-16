// DEPRECATED: Adapter layer over unified plan module in ./plan
// TODO: Remove usages importing from '@/lib/plans' and switch to '@/lib/plan'

import { PLANS, normalizePlan, getDailyQuota } from './plan'

export type PlanName = keyof typeof PLANS

type PricingPlanShape = {
  name: string
  price: number
  yearlyPrice?: number
  interval: 'month' | null
  dailyLimit: number
  featuresCount: number
  features: string[]
  clerkPlanId?: string | undefined
}

export const PRICING_PLANS: Record<PlanName, PricingPlanShape> = Object.fromEntries(
  Object.values(PLANS).map(p => [p.id, {
    name: p.name,
    price: p.monthlyPrice,
    yearlyPrice: p.yearlyPrice,
    interval: p.id === 'free' ? null : 'month',
    dailyLimit: p.quota.generationsPerDay,
    featuresCount: p.features.length,
    features: p.features,
    clerkPlanId: p.clerkPlanId
  }])
) as Record<PlanName, PricingPlanShape>

export function getPlanByName(planName: string) {
  return PRICING_PLANS[normalizePlan(planName)] || null
}

export function getDailyLimit(planName: string): number {
  return getDailyQuota(normalizePlan(planName))
}
