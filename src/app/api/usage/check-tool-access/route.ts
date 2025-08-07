import { NextRequest } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkToolAccess } from '@/lib/usage'
import { 
  createErrorResponse, 
  createSuccessResponse,
  AuthenticationError,
  withErrorHandling
} from '@/lib/errors'

async function handleCheckToolAccess(request: NextRequest) {
  const user = await currentUser()
  
  if (!user) {
    throw new AuthenticationError()
  }

  const body = await request.json()
  const { toolId } = body

  if (!toolId) {
    throw new Error('Tool ID is required')
  }

  const result = await checkToolAccess(user.id, toolId)
  
  return createSuccessResponse(result)
}

export const POST = withErrorHandling(async (request: NextRequest) => {
  try {
    return await handleCheckToolAccess(request)
  } catch (error) {
    const appError = error instanceof Error ? error : new Error(String(error))
    return createErrorResponse(appError, {
      url: request.url,
      userAgent: request.headers.get('user-agent') || undefined,
    })
  }
})
