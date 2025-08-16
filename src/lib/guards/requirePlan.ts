import { auth } from '@clerk/nextjs/server'
import { normalizePlan, type PlanId } from '@/lib/plan'

interface SessionClaimsShape { plan?: string }
interface AuthShape { userId?: string | null; sessionClaims?: SessionClaimsShape }

export async function requirePlan(min: PlanId) {
  const order: PlanId[] = ['free','starter','pro']
  const a = (await auth()) as unknown as AuthShape
  if (!a.userId) throw new Error('UNAUTHENTICATED')
  const plan = normalizePlan(a.sessionClaims?.plan)
  if (order.indexOf(plan) < order.indexOf(min)) throw new Error('PAYWALL')
  return { userId: a.userId, plan }
}
