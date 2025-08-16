// Unified canonical plan definitions (marketing + quotas + features + clerk IDs)
export type PlanId = 'free' | 'starter' | 'pro'

interface UnifiedPlanDef {
  id: PlanId
  name: string
  monthlyPrice: number
  yearlyPrice?: number
  quota: { generationsPerDay: number }
  features: string[]
  clerkPlanId?: string | undefined
}

const legacyMap: Record<string, PlanId> = {
  free: 'free',
  starter: 'starter',
  pro: 'pro',
  plus: 'pro', // legacy alias
  business: 'pro' // legacy collapsed into pro tier
}

export const PLANS: Record<PlanId, UnifiedPlanDef> = {
  free: {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    quota: { generationsPerDay: 3 },
    features: ['3 AI generations/day', 'Access to all tools (usage limited)', 'Community support']
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: 9.99,
    yearlyPrice: 99.9,
    quota: { generationsPerDay: 50 },
    features: ['50 AI generations/day', 'All tools', 'PDF export', 'Priority queue'],
    clerkPlanId: process.env.NEXT_PUBLIC_CLERK_STARTER_PLAN_ID
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 17.99,
    yearlyPrice: 179.9,
    quota: { generationsPerDay: 200 },
    features: ['200 AI generations/day', 'All tools', 'Advanced exports', 'Priority support'],
    clerkPlanId: process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_ID
  }
}

export function normalizePlan(input?: string | null): PlanId {
  if (!input) return 'free'
  return legacyMap[input.toLowerCase()] || 'free'
}

export function getDailyQuota(plan: PlanId) {
  return PLANS[plan].quota.generationsPerDay
}

export function hasFeature(plan: PlanId, feature: string) {
  return PLANS[plan].features.includes(feature)
}

export function getPlanDefinition(id: string | null | undefined) {
  return PLANS[normalizePlan(id)]
}

export function listPlans(): UnifiedPlanDef[] {
  return Object.values(PLANS)
}

// Adapter exports to ease migration from older modules (plans.ts / constants PLAN_LIMITS)
export const PLAN_IDS = Object.keys(PLANS) as PlanId[]

// Helper: determine if a given tool is allowed for a plan.
// During migration we still rely on PLAN_LIMITS allowedTools (all tools currently allowed for paid tiers, limited usage enforced elsewhere)
// To avoid circular import, consumer can optionally provide allowedTools list.
export function isToolAllowed(plan: PlanId, toolId: string, allowedTools?: readonly string[]) {
  if (plan === 'free') {
    // Free tier: allow all tools but usage quota is low; adjust here if certain tools should be gated.
    return true
  }
  if (allowedTools) return allowedTools.includes(toolId)
  return true
}
