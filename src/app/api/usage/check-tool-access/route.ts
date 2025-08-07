import { NextRequest } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkToolAccess } from '@/lib/usage'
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

  // Validate that this is a known tool ID
  const validTools = [
    'competitor-analysis',
    'idea-refiner', 
    'pitch-generator',
    'pitch-deck-builder',
    'market-validation',
    'plan-comparator'
  ]
  
  if (!validTools.includes(toolId)) {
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
    return createErrorResponse(appError, {
      url: request.url,
      userAgent: request.headers.get('user-agent') || undefined,
    })
  }
})
