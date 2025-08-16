import { NextRequest } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkUsageLimit, incrementUsage, checkToolAccess } from '@/lib/usage'
import { getPlanFromClaims } from '@/lib/auth/plan-claims'
import { getDailyQuota, normalizePlan } from '@/lib/plan'
import { getAIResponse } from '@/lib/getAIResponse'
import { supabase } from '@/lib/supabase'
import { type ToolId } from '@/lib/constants'
import { 
  createErrorResponse, 
  createSuccessResponse,
  validateRequiredFields,
  validateStringLength,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  handleDatabaseError,
  withErrorHandling
} from '@/lib/errors'
import { requirePlan } from '@/lib/guards/requirePlan'

interface GenerateRequest extends Record<string, unknown> {
  toolName: string
  userInput: string
  quality?: string
}

async function handleGenerate(request: NextRequest) {
  const user = await currentUser()
  
  if (!user) {
    throw new AuthenticationError()
  }

  const body: GenerateRequest = await request.json()

  if (['high','premium','comprehensive'].includes(String(body.quality))) {
    try { await requirePlan('starter') } catch { throw new ValidationError('Upgrade required for premium quality generations') }
  }
  
  // Validate input
  validateRequiredFields(body, ['toolName', 'userInput'])
  validateStringLength(body.userInput, 'userInput', 10, 10000)
  
  const { toolName, userInput, quality = 'standard' } = body

  // Validate quality parameter
  if (!['quick', 'standard', 'high', 'premium', 'comprehensive'].includes(quality)) {
    throw new ValidationError('Invalid quality parameter')
  }

  // Check tool access based on plan
  const toolAccess = await checkToolAccess(user.id, toolName as ToolId)
  if (!toolAccess.canAccess) {
    throw new ValidationError(
      `This tool requires a ${(toolAccess.allowedTools as ToolId[]).includes(toolName as ToolId) ? 'higher' : 'paid'} plan. Please upgrade to access this feature.`
    )
  }

  // Determine plan from claims (fast, no DB) for primary quota gate
  const claimPlan = normalizePlan(await getPlanFromClaims())
  const dailyLimit = getDailyQuota(claimPlan)
  const { canUse, remainingUses, dailyLimit: legacyDailyLimit, planName } = await checkUsageLimit(user.id)
  // Prefer stricter of the two (should match); if drift detected, enforce lower remaining.
  const effectiveDailyLimit = Math.min(dailyLimit, legacyDailyLimit)
  const effectiveRemaining = remainingUses // already derived from legacy path; TODO: compute from claim-based once usage table stores unified count
  if (!canUse) {
    throw new RateLimitError(
      'Usage limit exceeded. Please upgrade your plan to continue.',
    )
  }
  if (!canUse) {
    throw new RateLimitError(
      'Usage limit exceeded. Please upgrade your plan to continue.',
    )
  }

  // Generate analysis ID
  const analysisId = `${toolName}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  // Track analytics - generation started
  try {
    await supabase
      .from('analytics_events')
      .insert({
        user_id: user.id,
        event_type: 'generation_started',
        tool_name: toolName,
        metadata: { quality, input_length: userInput.length },
        timestamp: new Date().toISOString()
      })
  } catch (analyticsError) {
    // Analytics events might fail if table doesn't exist - continue anyway
    console.log('Analytics tracking failed, continuing with generation:', analyticsError?.toString())
  }

  // Generate AI response
  let aiResponse;
  try {
    console.log(`Generating AI response for tool: ${toolName}`)
  aiResponse = await getAIResponse(toolName, String(userInput), (quality as 'quick' | 'standard' | 'comprehensive'))
    
    if (!aiResponse?.markdown) {
      console.error('No markdown in AI response')
      throw new ValidationError('Failed to generate AI response: Empty response')
    }
  } catch (error) {
    console.error('Error generating AI response:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    
    // In development, provide a fallback response instead of throwing an error
    if (process.env.NODE_ENV === 'development') {
      console.log('Using fallback response in development mode')
      aiResponse = {
        markdown: `# Fallback Response for ${toolName}\n\nThis is a fallback response generated because the AI service encountered an error: ${errorMessage}\n\nIn a production environment, you would receive a detailed analysis based on your input. Please check your environment configuration and try again.`,
        rawJson: {
          error: errorMessage,
          isFallback: true,
          toolName,
          quality,
          timestamp: new Date().toISOString()
        }
      }
    } else {
      throw new ValidationError(`Failed to generate AI response: ${errorMessage}`)
    }
  }

  const responseContent = aiResponse.markdown

  // Save to database - try both table formats for compatibility
  try {
    // Try new format first
    await supabase
      .from('user_analyses')
      .insert({
        id: analysisId,
        user_id: user.id,
        tool_name: toolName,
        input_text: userInput,
        output_text: responseContent,
        quality_level: quality,
        created_at: new Date().toISOString(),
        metadata: {
          word_count: responseContent.split(' ').length,
          readability_score: calculateReadabilityScore(responseContent),
          raw_json: aiResponse.rawJson
        }
      })
  } catch (userAnalysesError) {
    // Fallback to old format
    console.warn('New table format failed, trying fallback:', userAnalysesError)
    try {
      await supabase
        .from('analysis')
        .insert({
          id: analysisId,
          user_id: user.id,
          tool_name: toolName,
          inputs: { userInput, quality },
          markdown_output: responseContent,
          raw_json: aiResponse.rawJson,
          created_at: new Date().toISOString()
        })
    } catch (analysisError) {
      throw handleDatabaseError(analysisError)
    }
  }

  // Increment usage
  await incrementUsage(user.id)

  // Track completion
  try {
    await supabase
      .from('analytics_events')
      .insert({
        user_id: user.id,
        event_type: 'generation_completed',
        tool_name: toolName,
        metadata: { 
          analysis_id: analysisId,
          output_length: responseContent.length,
          quality
        },
        timestamp: new Date().toISOString()
      })
  } catch {
    // Non-critical error - continue
  }

  return createSuccessResponse({
    analysisId,
    content: responseContent,
    metadata: {
      title: `${toolName.replace('-', ' ')} Analysis`,
      analysisId,
      quality,
      wordCount: responseContent.split(' ').length,
  remainingUses: effectiveDailyLimit === Infinity ? Infinity : Math.max(0, effectiveRemaining - 1),
  planName: planName || claimPlan
    }
  })
}

export const POST = withErrorHandling(async (request: NextRequest) => {
  try {
    // Set a timeout to avoid hanging requests
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout after 30s')), 30000)
    })

    // Race the actual handler against the timeout
    const result = await Promise.race([
      handleGenerate(request),
      timeoutPromise
    ]) as ReturnType<typeof handleGenerate>
    
    return result
  } catch (error) {
    console.error('Error in generate API route:', error)
    
    // Better error classification
    let appError: Error
    
    if (error instanceof Error) {
      appError = error
      
      // Handle timeout errors specially
      if (error.message.includes('timeout')) {
        return createErrorResponse(
          new Error('Request timed out. Please try again later.'),
          { code: 'TIMEOUT', statusCode: 504 }
        )
      }
    } else {
      appError = new Error(String(error))
    }
    
    // For development mode, we'll return a more detailed error
    const additionalContext: Record<string, unknown> = {
      url: request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'unknown'
    }
    const ua = request.headers.get('user-agent')
    if (ua) additionalContext.userAgent = ua
    const ip = request.headers.get('x-forwarded-for')
    if (ip) additionalContext.ip = ip
    
    return createErrorResponse(appError, additionalContext)
  }
})

function calculateReadabilityScore(text: string): number {
  const sentences = text.split(/[.!?]+/).length - 1
  const words = text.split(/\s+/).length
  const syllables = text.split(/[aeiouAEIOU]/).length - 1
  
  if (sentences === 0 || words === 0) return 0
  
  // Simplified Flesch Reading Ease formula
  const score = 206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words))
  return Math.max(0, Math.min(100, score))
}
