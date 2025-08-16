import { auth } from '@clerk/nextjs/server'
import type { PlanId } from '@/lib/plan'

interface SessionClaimsShape { plan?: string }
interface AuthShape { userId?: string | null; sessionClaims?: SessionClaimsShape }

export async function requirePlan(min: PlanId) {
  const order: PlanId[] = ['free','starter','pro','business']
  const a = (await auth()) as unknown as AuthShape
  if (!a.userId) throw new Error('UNAUTHENTICATED')
  const plan = (a.sessionClaims?.plan as PlanId) || 'free'
  if (order.indexOf(plan) < order.indexOf(min)) throw new Error('PAYWALL')
  return { userId: a.userId, plan }
}
