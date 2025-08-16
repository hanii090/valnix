import { NextRequest } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkUsageLimit } from '@/lib/usage'
import { getPlanFromClaims } from '@/lib/auth/plan-claims'
import { getDailyQuota, normalizePlan } from '@/lib/plan'
import { 
  createErrorResponse, 
  createSuccessResponse,
  AuthenticationError,
  withErrorHandling
} from '@/lib/errors'

async function handleCheckUsage() {
  const user = await currentUser()
  
  if (!user) {
    throw new AuthenticationError()
  }

  const claimPlan = normalizePlan(await getPlanFromClaims())
  const claimQuota = getDailyQuota(claimPlan)
  const dbResult = await checkUsageLimit(user.id)
  return createSuccessResponse({
    ...dbResult,
    planName: dbResult.planName || claimPlan,
    claimPlan,
    claimQuota
  })
}

export const GET = withErrorHandling(async (request: NextRequest) => {
  try {
    return await handleCheckUsage()
  } catch (error) {
    const appError = error instanceof Error ? error : new Error(String(error))
    return createErrorResponse(appError, {
      url: request.url,
      userAgent: request.headers.get('user-agent') || undefined,
    })
  }
})
