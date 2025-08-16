import { auth, clerkClient } from '@clerk/nextjs/server'
import { normalizePlan, type PlanId } from '@/lib/plan'

interface SessionClaimsShape { plan?: string; features?: string[] }
interface AuthShape { userId?: string | null; sessionClaims?: SessionClaimsShape }

export async function getPlanFromClaims(): Promise<PlanId> {
  const a = (await auth()) as AuthShape
  const claim = normalizePlan(a.sessionClaims?.plan)
  if (claim !== 'free') return claim
  if (a.userId) {
    try {
  const client = await clerkClient()
  const user = await client.users.getUser(a.userId as string)
      return normalizePlan(user.publicMetadata.plan as string | undefined)
    } catch {
      return 'free'
    }
  }
  return 'free'
}

export async function hasFeatureFromClaims(feature: string) {
  const a = (await auth()) as AuthShape
  const claimFeatures = a.sessionClaims?.features || []
  if (claimFeatures.includes(feature)) return true
  if (a.userId) {
    try {
  const client = await clerkClient()
  const user = await client.users.getUser(a.userId as string)
      const metaFeatures = (user.publicMetadata.features as string[]) || []
      return metaFeatures.includes(feature)
    } catch {
      return false
    }
  }
  return false
}
