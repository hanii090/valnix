import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { generateAIResponse, generateFollowUp } from '@/lib/openrouter'
import { supabase } from '@/lib/supabase'
import { checkUsageLimit, incrementUsage } from '@/lib/usage'
import { responseCache, findSimilarCachedResponse } from '@/lib/cache'
import { requestQueue, rateLimiter, RateLimitError, QueueFullError } from '@/lib/queue'

// Enhanced analytics tracking
interface AnalyticsEvent {
  user_id: string
  event_type: 'generation_started' | 'generation_completed' | 'generation_failed' | 'follow_up'
  tool_name: string
  metadata?: Record<string, unknown>
  timestamp: string
}

async function trackAnalytics(event: AnalyticsEvent) {
  try {
    await supabase
      .from('analytics_events')
      .insert(event)
  } catch (error) {
    console.error('Analytics tracking failed:', error)
    // Don't fail the main request if analytics fails
  }
}

// Simple readability score calculation
function calculateReadabilityScore(text: string): number {
  const sentences = text.split(/[.!?]+/).length - 1
  const words = text.split(/\s+/).length
  const syllables = text.split(/[aeiouAEIOU]/).length - 1
  
  if (sentences === 0 || words === 0) return 0
  
  // Simplified Flesch Reading Ease formula
  const score = 206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words))
  return Math.max(0, Math.min(100, score))
}

// Quality-based prompts enhancement
function enhancePromptForQuality(basePrompt: string, quality: string): string {
  const qualityEnhancements = {
    quick: '\n\nIMPORTANT: Provide a concise but comprehensive analysis. Focus on the most critical insights and keep responses clear and actionable.',
    standard: '\n\nIMPORTANT: Provide a balanced, thorough analysis with detailed insights and practical recommendations.',
    comprehensive: '\n\nIMPORTANT: Provide an in-depth, comprehensive analysis with extensive research, detailed examples, multiple perspectives, and advanced strategic insights. Include additional sections for implementation strategies and risk mitigation.'
  }
  
  return basePrompt + (qualityEnhancements[quality as keyof typeof qualityEnhancements] || qualityEnhancements.standard)
}

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { toolName, userInput, analysisId, followUpQuestion, quality = 'standard' } = body

    if (!toolName || (!userInput && !followUpQuestion)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate quality parameter
    if (!['quick', 'standard', 'comprehensive'].includes(quality)) {
      return NextResponse.json(
        { error: 'Invalid quality parameter. Must be: quick, standard, or comprehensive' },
        { status: 400 }
      )
    }

    // Track analytics for generation start
    await trackAnalytics({
      user_id: user.id,
      event_type: followUpQuestion ? 'follow_up' : 'generation_started',
      tool_name: toolName,
      metadata: {
        input_length: userInput?.length || followUpQuestion?.length,
        has_analysis_id: !!analysisId,
        quality_level: quality
      },
      timestamp: new Date().toISOString()
    })

    // Enhanced rate limiting
    const userRateLimit = rateLimiter.checkUserLimit(user.id, 10, 60000) // 10 requests per minute
    const globalRateLimit = rateLimiter.checkGlobalLimit(100, 60000) // 100 global requests per minute

    if (!userRateLimit) {
      const resetTime = rateLimiter.getUserResetTime(user.id)
      const retryAfter = resetTime ? Math.ceil((resetTime - Date.now()) / 1000) : 60

      return NextResponse.json(
        { 
          error: 'Rate limit exceeded. Please try again later.',
          retryAfter,
          remaining: rateLimiter.getUserRemainingRequests(user.id)
        },
        { 
          status: 429,
          headers: {
            'Retry-After': retryAfter.toString(),
            'X-RateLimit-Remaining': rateLimiter.getUserRemainingRequests(user.id).toString()
          }
        }
      )
    }

    if (!globalRateLimit) {
      return NextResponse.json(
        { error: 'Service temporarily unavailable. Please try again later.' },
        { status: 503 }
      )
    }

    // Check cache for similar requests (only for new analyses)
    if (!followUpQuestion) {
      const cacheKey = `${userInput}_${toolName}_${quality}`
      let cachedResult = responseCache.get(userInput, toolName, quality)
      
      if (!cachedResult) {
        // Try to find similar cached response
        cachedResult = findSimilarCachedResponse(userInput, toolName, quality, 0.85)
      }

      if (cachedResult) {
        // Return cached result with indication it's from cache
        return NextResponse.json({
          ...cachedResult,
          metadata: {
            ...cachedResult.metadata,
            fromCache: true,
            cacheHit: true
          }
        })
      }
    }

    let result: { markdown: string; rawJson: Record<string, unknown> }
    let analysisRecord: { id: string } | null = null

    if (followUpQuestion && analysisId) {
      // Handle follow-up question
      const { data: originalAnalysis } = await supabase
        .from('analysis')
        .select('markdown_output')
        .eq('id', analysisId)
        .eq('user_id', user.id)
        .single()

      if (!originalAnalysis) {
        await trackAnalytics({
          user_id: user.id,
          event_type: 'generation_failed',
          tool_name: toolName,
          metadata: {
            failure_reason: 'original_analysis_not_found',
            analysis_id: analysisId
          },
          timestamp: new Date().toISOString()
        })

        return NextResponse.json(
          { error: 'Original analysis not found' },
          { status: 404 }
        )
      }

      result = await generateFollowUp(
        originalAnalysis.markdown_output,
        followUpQuestion,
        toolName
      )

      // Update the original analysis with follow-up
      const updatedMarkdown = `${originalAnalysis.markdown_output}\n\n---\n\n## Follow-up: ${followUpQuestion}\n\n${result.markdown}`
      
      await supabase
        .from('analysis')
        .update({
          markdown_output: updatedMarkdown,
          raw_json: {
            ...result.rawJson,
            hasFollowUps: true,
            lastFollowUpAt: new Date().toISOString()
          }
        })
        .eq('id', analysisId)
        .eq('user_id', user.id)

    } else {
      // Handle new analysis with queuing system
      try {
        result = await requestQueue.enqueue(
          user.id,
          toolName,
          userInput,
          quality,
          () => generateAIResponse(toolName, userInput, quality),
          1 // Default priority
        )

        // Cache the result for future requests
        responseCache.set(userInput, toolName, quality, {
          ...result,
          metadata: {
            ...result.rawJson,
            userInput, // Store for similarity matching
            cached: true,
            generatedAt: new Date().toISOString()
          }
        })

        // Calculate analysis quality metrics
        const analysisMetrics = {
          word_count: result.markdown.split(' ').length,
          section_count: (result.markdown.match(/^##/gm) || []).length,
          has_tables: result.markdown.includes('|'),
          has_lists: result.markdown.includes('- ') || result.markdown.includes('* '),
          generation_time: Date.now(),
          input_length: userInput.length,
          quality_level: quality,
          readability_score: calculateReadabilityScore(result.markdown)
        }

        // Save to database with enhanced metadata
        const { data: analysis, error: analysisError } = await supabase
          .from('analysis')
          .insert({
            user_id: user.id,
            tool_name: toolName,
            user_input: userInput,
            markdown_output: result.markdown,
            raw_json: {
              ...result.rawJson,
              quality_level: quality,
              analysis_metrics: analysisMetrics
            }
          })
          .select()
          .single()

        if (analysisError) {
          console.error('Database error:', analysisError)
          // Don't fail the request, just log the error
        } else {
          result.metadata = {
            ...result.rawJson,
            analysisId: analysis.id,
            title: `${toolName.replace('-', ' ')} Analysis`,
            metrics: analysisMetrics
          }
        }

        // Increment usage only after successful generation
        await incrementUsage(user.id)

      } catch (queueError) {
        // Handle specific queue errors
        if (queueError instanceof QueueFullError) {
          return NextResponse.json(
            { error: 'Service is currently busy. Please try again in a few moments.' },
            { status: 503 }
          )
        }
        
        if (queueError instanceof RateLimitError) {
          return NextResponse.json(
            { 
              error: 'Rate limit exceeded. Please try again later.',
              retryAfter: queueError.retryAfter 
            },
            { 
              status: 429,
              headers: queueError.retryAfter ? {
                'Retry-After': queueError.retryAfter.toString()
              } : {}
            }
          )
        }

        // Generic error
        throw queueError
      }
    }
            metrics: analysisMetrics
          }
        })
        .select('id')
        .single()

      if (analysisError) {
        console.error('Analysis save error:', analysisError)
        await trackAnalytics({
          user_id: user.id,
          event_type: 'generation_failed',
          tool_name: toolName,
          metadata: {
            failure_reason: 'database_save_error',
            error: analysisError.message
          },
          timestamp: new Date().toISOString()
        })

        return NextResponse.json(
          { error: 'Failed to save analysis' },
          { status: 500 }
        )
      }

      analysisRecord = analysis

      // Increment usage count
      try {
        await incrementUsage(user.id)
      } catch (usageError) {
        console.error('Usage increment error:', usageError)
        // Don't fail the request if usage increment fails
      }
    }

    // Track successful completion
    await trackAnalytics({
      user_id: user.id,
      event_type: 'generation_completed',
      tool_name: toolName,
      metadata: {
        analysis_id: analysisRecord?.id || analysisId,
        is_follow_up: !!followUpQuestion,
        word_count: result.markdown.split(' ').length,
        quality_level: quality
      },
      timestamp: new Date().toISOString()
    })

    return NextResponse.json({
      markdown: result.markdown,
      metadata: {
        ...result.rawJson,
        analysisId: analysisRecord?.id || analysisId,
        isFollowUp: !!followUpQuestion,
        qualityLevel: quality,
        generatedAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Generation error:', error)
    
    // Track error
    try {
      const user = await currentUser()
      if (user) {
        await trackAnalytics({
          user_id: user.id,
          event_type: 'generation_failed',
          tool_name: 'unknown',
          metadata: {
            failure_reason: 'server_error',
            error: error instanceof Error ? error.message : 'Unknown error'
          },
          timestamp: new Date().toISOString()
        })
      }
    } catch (analyticsError) {
      console.error('Analytics error tracking failed:', analyticsError)
    }

    return NextResponse.json(
      { error: 'Internal server error. Please try again.' },
      { status: 500 }
    )
  }
}
