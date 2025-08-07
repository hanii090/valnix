import { NextRequest } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkUsageLimit } from '@/lib/usage'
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

  const result = await checkUsageLimit(user.id)
  
  return createSuccessResponse(result)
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
