import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkUsageLimit, incrementUsage } from '@/lib/usage'
import { generateAIResponse } from '@/lib/openrouter'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { toolName, userInput, quality = 'standard' } = await request.json()

    if (!toolName || !userInput) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check usage limits
    const { canUse, remainingUses } = await checkUsageLimit(user.id)
    if (!canUse) {
      return NextResponse.json(
        { 
          error: 'Usage limit exceeded. Please upgrade your plan to continue.',
          remaining: remainingUses 
        },
        { status: 429 }
      )
    }

    // Generate analysis ID
    const analysisId = `${toolName}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Track analytics - generation started
    await supabase
      .from('analytics_events')
      .insert({
        user_id: user.id,
        event_type: 'generation_started',
        tool_name: toolName,
        metadata: { quality, input_length: userInput.length },
        timestamp: new Date().toISOString()
      })

    try {
      // Generate AI response
      const aiResponse = await generateAIResponse(toolName, userInput, quality)
      
      if (!aiResponse || !aiResponse.markdown) {
        throw new Error('Failed to generate AI response')
      }

      const responseContent = aiResponse.markdown

      // Save to database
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

      // Increment usage
      await incrementUsage(user.id)

      // Track completion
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

      return NextResponse.json({
        success: true,
        analysisId,
        content: responseContent,
        metadata: {
          title: `${toolName.replace('-', ' ')} Analysis`,
          analysisId,
          quality,
          wordCount: responseContent.split(' ').length
        }
      })

    } catch (generationError) {
      console.error('AI generation error:', generationError)
      
      // Track error
      await supabase
        .from('analytics_events')
        .insert({
          user_id: user.id,
          event_type: 'generation_failed',
          tool_name: toolName,
          metadata: { error: generationError instanceof Error ? generationError.message : 'Unknown error' },
          timestamp: new Date().toISOString()
        })

      return NextResponse.json(
        { error: 'Failed to generate response. Please try again.' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function calculateReadabilityScore(text: string): number {
  const sentences = text.split(/[.!?]+/).length - 1
  const words = text.split(/\s+/).length
  const syllables = text.split(/[aeiouAEIOU]/).length - 1
  
  if (sentences === 0 || words === 0) return 0
  
  // Simplified Flesch Reading Ease formula
  const score = 206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words))
  return Math.max(0, Math.min(100, score))
}
