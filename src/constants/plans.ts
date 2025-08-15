import { TOOL_IDS } from '@/lib/constants'

export type PlanTier = 'free' | 'starter' | 'pro'

export interface PlanDefinition {
  id: PlanTier
  name: string
  monthlyPrice: number
  dailyLimit: number
  features: string[]
}

export const PLAN_DEFINITIONS: Record<PlanTier, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    dailyLimit: 3,
    features: ['3 AI generations / day', 'Access to core tools', 'Community support']
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: 9.99,
    dailyLimit: 50,
    features: ['50 AI generations / day', 'All tools', 'PDF export', 'Priority queue']
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 17.99,
    dailyLimit: 200,
    features: ['200 AI generations / day', 'All tools', 'Advanced export', 'Priority support']
  }
}

const LEGACY_NAME_MAP: Record<string, PlanTier> = {
  starter: 'starter',
  free: 'free',
  pro: 'pro',
  plus: 'pro',
  business: 'pro'
}

export function normalizePlanName(input?: string | null): PlanTier {
  if (!input) return 'free'
  const k = input.toLowerCase()
  return LEGACY_NAME_MAP[k] || 'free'
}

export function getPlanForUserRecord(planName?: string | null) {
  return PLAN_DEFINITIONS[normalizePlanName(planName)]
}

export function getDailyLimitForPlan(planName?: string | null) {
  return getPlanForUserRecord(planName).dailyLimit
}

export const ALL_TOOL_IDS = [...TOOL_IDS]
