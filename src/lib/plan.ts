export type PlanId = 'free' | 'starter' | 'pro' | 'business'

// Minimal canonical plan map (independent of existing PLAN_LIMITS for Clerk claims sizing)
export const PLANS = {
  free: { quota: { generationsPerDay: 3 }, features: ['basic-tools'] },
  starter: { quota: { generationsPerDay: 50 }, features: ['all-tools'] },
  pro: { quota: { generationsPerDay: 200 }, features: ['all-tools', 'priority'] },
  business: { quota: { generationsPerDay: 1000 }, features: ['all-tools', 'priority', 'teams'] },
} as const

// TODO: Unify PLAN_LIMITS (detailed marketing features) and this minimal PLANS map.
// Short term: PLANS used only for session claims sizing & quick gating. PLAN_LIMITS remains for UI.

export function normalizePlan(p?: string | null): PlanId {
  if (!p) return 'free'
  const k = p.toLowerCase()
  if (k === 'plus') return 'pro'
  if (k === 'starter') return 'starter'
  if (k === 'business') return 'business'
  if (k === 'pro') return 'pro'
  return 'free'
}

export function hasFeature(plan: PlanId, feature: string) {
  return (PLANS[plan].features as readonly unknown[]).includes(feature as any)
}

export function getDailyQuota(plan: PlanId) {
  return PLANS[plan].quota.generationsPerDay
}
