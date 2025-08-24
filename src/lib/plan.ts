// Unified canonical plan definitions (marketing + quotas + features + stripe price IDs)
export type PlanId = 'free' | 'starter' | 'pro' | 'business'

interface UnifiedPlanDef {
  id: PlanId
  name: string
  monthlyPrice: number
  yearlyPrice?: number
  quota: { generationsPerDay: number }
  features: string[]
  highlights: string[]
  stripePriceId?: {
    monthly: string
    yearly?: string
  }
}

const legacyMap: Record<string, PlanId> = {
  free: 'free',
  starter: 'starter',
  pro: 'pro',
  plus: 'pro', // legacy alias
  business: 'business'
}

export const PLANS: Record<PlanId, UnifiedPlanDef> = {
  free: {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    quota: { generationsPerDay: 5 },
    features: [
      '5 AI generations per day',
      'Access to all 6 business planning tools',
      'Basic PDF export',
      'Community support',
      'Standard response time'
    ],
    highlights: [
      'Perfect for trying out Valnix',
      'No credit card required',
      'Full access to core features'
    ]
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: 10,
    yearlyPrice: 100,
    quota: { generationsPerDay: 25 },
    features: [
      '25 AI generations per day',
      'All 6 business planning tools',
      'Enhanced PDF export with branding',
      'Priority queue access',
      'Plan Gallery access',
      'Email support',
      'Advanced export formats'
    ],
    highlights: [
      'Best for individual entrepreneurs',
      'Save 17% with yearly billing',
      'Professional business plans'
    ],
    stripePriceId: {
      monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || 'price_starter_monthly',
      yearly: process.env.STRIPE_PRICE_STARTER_YEARLY || 'price_starter_yearly'
    }
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 29,
    yearlyPrice: 290,
    quota: { generationsPerDay: 100 },
    features: [
      '100 AI generations per day',
      'All 6 business planning tools',
      'Premium PDF export with custom branding',
      'Priority queue access',
      'Plan Gallery access',
      'Priority email support',
      'Advanced export formats (Word, PowerPoint)',
      'Custom templates',
      'Analytics dashboard'
    ],
    highlights: [
      'Best for growing startups',
      'Save 17% with yearly billing',
      'Unlimited business planning'
    ],
    stripePriceId: {
      monthly: process.env.STRIPE_PRICE_PRO_MONTHLY || 'price_pro_monthly',
      yearly: process.env.STRIPE_PRICE_PRO_YEARLY || 'price_pro_yearly'
    }
  },
  business: {
    id: 'business',
    name: 'Business',
    monthlyPrice: 79,
    yearlyPrice: 790,
    quota: { generationsPerDay: Infinity },
    features: [
      'Unlimited AI generations per day',
      'All 6 business planning tools',
      'Enterprise PDF export with full branding',
      'Highest priority queue access',
      'Plan Gallery access',
      'Dedicated support manager',
      'All export formats (PDF, Word, PowerPoint, Excel)',
      'Custom templates & branding',
      'Advanced analytics dashboard',
      'Team collaboration features',
      'API access',
      'Custom integrations'
    ],
    highlights: [
      'Best for established businesses',
      'Save 17% with yearly billing',
      'Enterprise-grade features'
    ],
    stripePriceId: {
      monthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY || 'price_business_monthly',
      yearly: process.env.STRIPE_PRICE_BUSINESS_YEARLY || 'price_business_yearly'
    }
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

// Adapter exports to ease migration from older modules
export const PLAN_IDS = Object.keys(PLANS) as PlanId[]

// Helper: determine if a given tool is allowed for a plan.
export function isToolAllowed(plan: PlanId, toolId: string, allowedTools?: readonly string[]) {
  if (plan === 'free') {
    // Free tier: allow all tools but usage quota is low
    return true
  }
  if (allowedTools) return allowedTools.includes(toolId)
  return true
}

// Helper: check if user can access Plan Gallery
export function canAccessPlanGallery(plan: PlanId): boolean {
  return plan !== 'free'
}

// Helper: check if user has priority support
export function hasPrioritySupport(plan: PlanId): boolean {
  return plan === 'pro' || plan === 'business'
}

// Helper: check if user has custom branding
export function hasCustomBranding(plan: PlanId): boolean {
  return plan === 'pro' || plan === 'business'
}
