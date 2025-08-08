import { NextRequest } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { generateAIResponseStream } from '@/lib/openrouter'
import { checkUsageLimit, incrementUsage } from '@/lib/usage'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { toolName, userInput, quality = 'standard' } = await request.json()

    if (!toolName || typeof toolName !== 'string' || !userInput || typeof userInput !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid required fields' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Check usage limits
    const { canUse, remainingUses } = await checkUsageLimit(user.id)
    if (!canUse) {
      return new Response(
        JSON.stringify({ 
          error: 'Usage limit exceeded. Please upgrade your plan to continue.',
          remaining: remainingUses 
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Create analysis record
    const analysisId = `${toolName}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Track analytics
    await supabase
      .from('analytics_events')
      .insert({
        user_id: user.id,
        event_type: 'generation_started',
        tool_name: toolName,
        metadata: { quality, input_length: userInput.length },
        timestamp: new Date().toISOString()
      })

    // Create streaming response
  const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullContent = ''
          
          // Send initial progress
          controller.enqueue(new TextEncoder().encode(JSON.stringify({
            type: 'progress',
            stage: 'analyzing',
            message: 'Analyzing your input...'
          }) + '\n'))

          // Generate AI response with streaming
          const responseStream = await generateAIResponseStream(toolName, userInput, quality)
          
          controller.enqueue(new TextEncoder().encode(JSON.stringify({
            type: 'progress',
            stage: 'generating',
            message: 'Generating insights...'
          }) + '\n'))

          // Process streaming response
          const reader = responseStream.getReader()

          while (true) {
            const { done, value } = await reader.read()
            
            if (done) break

            const chunk = new TextDecoder().decode(value)
            fullContent += chunk

            // Send content chunks
            controller.enqueue(new TextEncoder().encode(JSON.stringify({
              type: 'content',
              data: chunk
            }) + '\n'))

            // Send periodic progress updates
            if (fullContent.length % 500 === 0) {
              controller.enqueue(new TextEncoder().encode(JSON.stringify({
                type: 'progress',
                stage: 'generating',
                message: `Generated ${Math.floor(fullContent.length / 100)} insights...`
              }) + '\n'))
            }
          }

          // Save to database (best-effort)
          try {
            await supabase
              .from('user_analyses')
              .insert({
                id: analysisId,
                user_id: user.id,
                tool_name: toolName,
                input_text: userInput,
                output_text: fullContent,
                quality_level: quality,
                created_at: new Date().toISOString(),
                metadata: {
                  word_count: fullContent.split(' ').length,
                  readability_score: calculateReadabilityScore(fullContent)
                }
              })
          } catch (dbErr) {
            console.warn('user_analyses insert failed, trying analysis table fallback:', dbErr)
            try {
              await supabase
                .from('analysis')
                .insert({
                  id: analysisId,
                  user_id: user.id,
                  tool_name: toolName,
                  inputs: { userInput, quality },
                  markdown_output: fullContent,
                  raw_json: { toolName, quality },
                  created_at: new Date().toISOString()
                })
            } catch (fallbackErr) {
              console.error('Failed to persist analysis in either table:', fallbackErr)
            }
          }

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
                output_length: fullContent.length,
                quality
              },
              timestamp: new Date().toISOString()
            })

          // Send completion
          controller.enqueue(new TextEncoder().encode(JSON.stringify({
            type: 'complete',
            analysisId,
            metadata: {
              title: `${toolName.replace('-', ' ')} Analysis`,
              analysisId,
              quality,
              wordCount: fullContent.split(' ').length
            }
          }) + '\n'))

        } catch (error) {
          console.error('Streaming error:', error)
          
          // Track error
          await supabase
            .from('analytics_events')
            .insert({
              user_id: user.id,
              event_type: 'generation_failed',
              tool_name: toolName,
              metadata: { error: error instanceof Error ? error.message : 'Unknown error' },
              timestamp: new Date().toISOString()
            })

          controller.enqueue(new TextEncoder().encode(JSON.stringify({
            type: 'error',
            message: error instanceof Error ? error.message : 'Generation failed'
          }) + '\n'))
        } finally {
          controller.close()
        }
      }
    })

  return new Response(stream, {
      headers: {
    // NDJSON for line-delimited JSON events
    'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      }
    })

  } catch (error) {
    console.error('API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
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
