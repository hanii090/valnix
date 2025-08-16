import { NextRequest } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkToolAccess } from '@/lib/usage'
import { TOOL_IDS } from '@/lib/constants'
import { 
  createErrorResponse, 
  createSuccessResponse,
  AuthenticationError,
  ValidationError,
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
    throw new ValidationError('Tool ID is required')
  }

  // Validate that this is a known tool ID via centralized constants
  if (!TOOL_IDS.includes(toolId)) {
    throw new ValidationError(`Invalid tool ID: ${toolId}`)
  }

  try {
    const result = await checkToolAccess(user.id, toolId)
    return createSuccessResponse(result)
  } catch (error) {
    console.error(`Error checking access for tool ${toolId}:`, error)
    throw error
  }
}

export const POST = withErrorHandling(async (request: NextRequest) => {
  try {
    return await handleCheckToolAccess(request)
  } catch (error) {
    const appError = error instanceof Error ? error : new Error(String(error))
  const ctx: Record<string, unknown> = { url: request.url }
  const ua = request.headers.get('user-agent')
  if (ua) ctx.userAgent = ua
  return createErrorResponse(appError, ctx)
  }
})
