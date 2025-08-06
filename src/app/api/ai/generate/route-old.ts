import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { generateAIResponse, generateFollowUp } from '@/lib/openrouter'
import { supabase } from '@/lib/supabase'
import { checkUsageLimit, incrementUsage } from '@/lib/usage'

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
        { error: 'Invalid quality parameter' },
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

    // Check usage limits (only for new analyses, not follow-ups)
    if (!followUpQuestion) {
      const usageCheck = await checkUsageLimit(user.id)
      
      if (!usageCheck.canUse) {
        await trackAnalytics({
          user_id: user.id,
          event_type: 'generation_failed',
          tool_name: toolName,
          metadata: {
            failure_reason: 'usage_limit_exceeded',
            current_usage: usageCheck.currentUsage,
            limit: usageCheck.limit
          },
          timestamp: new Date().toISOString()
        })

        return NextResponse.json(
          { 
            error: 'Usage limit exceeded',
            usage: usageCheck
          },
          { status: 429 }
        )
      }
    }

    let result: { markdown: string; rawJson: Record<string, unknown> }
    let analysisRecord: any = null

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
      // Handle new analysis with enhanced metadata and quality levels
      result = await generateAIResponse(toolName, userInput, quality)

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
      }

      // Save to database with enhanced metadata
      const { data: analysis, error: dbError } = await supabase
        .from('analysis')
        .insert({
          user_id: user.id,
          tool_name: toolName,
          inputs: { 
            userInput,
            timestamp: new Date().toISOString(),
            user_agent: req.headers.get('user-agent') || 'unknown'
          },
          markdown_output: result.markdown,
          raw_json: {
            ...result.rawJson,
            metrics: analysisMetrics
          }
        })
        .select()
        .single()

      if (dbError) {
        console.error('Database error:', dbError)
        
        await trackAnalytics({
          user_id: user.id,
          event_type: 'generation_failed',
          tool_name: toolName,
          metadata: {
            failure_reason: 'database_error',
            error: dbError.message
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
      await incrementUsage(user.id)

      // Add analysis ID to result
      result.rawJson.analysisId = analysis.id
    }

    // Track successful completion
    await trackAnalytics({
      user_id: user.id,
      event_type: 'generation_completed',
      tool_name: toolName,
      metadata: {
        analysis_id: analysisRecord?.id || analysisId,
        is_follow_up: !!followUpQuestion,
        word_count: result.markdown.split(' ').length
      },
      timestamp: new Date().toISOString()
    })

    return NextResponse.json({
      success: true,
      markdown: result.markdown,
      metadata: {
        ...result.rawJson,
        analysisId: analysisRecord?.id || analysisId,
        isFollowUp: !!followUpQuestion,
        generatedAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('AI generation error:', error)
    
    // Track error
    const user = await currentUser()
    if (user) {
      await trackAnalytics({
        user_id: user.id,
        event_type: 'generation_failed',
        tool_name: 'unknown',
        metadata: {
          failure_reason: 'unexpected_error',
          error: error instanceof Error ? error.message : 'unknown_error'
        },
        timestamp: new Date().toISOString()
      })
    }
    
    if (error instanceof Error && error.message.includes('usage limit')) {
      return NextResponse.json(
        { error: error.message },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to generate analysis' },
      { status: 500 }
    )
  }
}
