import { NextRequest } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkUsageLimit, incrementUsage, checkToolAccess } from '@/lib/usage'
import { type ToolId } from '@/lib/constants'
import { supabase } from '@/lib/supabase'
import { AI_TOOLS } from '@/lib/openrouter'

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

    // Check tool access (was missing here, allowed bypass before)
    try {
      const access = await checkToolAccess(user.id, toolName as ToolId)
      if (!access.canAccess) {
        return new Response(
          JSON.stringify({ 
            error: 'This tool is not available on your current plan. Please upgrade to access it.'
          }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        )
      }
    } catch {
      return new Response(
        JSON.stringify({ error: 'Failed to verify tool access.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Check usage limits (before starting upstream call) and EARLY CONSUME one generation to prevent abort exploit
  const { canUse, remainingUses, dailyLimit, planName } = await checkUsageLimit(user.id)
    if (!canUse) {
      return new Response(
        JSON.stringify({ 
          error: 'Usage limit exceeded. Please upgrade your plan to continue.',
          remaining: 0
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )
    }
    // Pre-increment usage so user cannot cancel stream before persistence to bypass limits
    try {
      await incrementUsage(user.id)
    } catch (err) {
      console.error('Early usage increment failed', err)
      return new Response(
        JSON.stringify({ error: 'Failed to record usage. Please try again.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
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

    // Create streaming response (provider-aware)
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder()
  const write = (obj: unknown) => controller.enqueue(encoder.encode(JSON.stringify(obj) + '\n'))
        let fullContent = ''

        // initial progress (include updated remaining uses after early increment)
        const remainingAfter = dailyLimit === Infinity ? Infinity : Math.max(0, (remainingUses - 1))
        write({ 
          type: 'progress', 
          stage: 'analyzing', 
          message: 'Analyzing your input...',
          remaining: remainingAfter,
          planName,
          dailyLimit
        })

        try {
          const tool = AI_TOOLS[toolName]
          if (!tool) throw new Error(`Unknown tool: ${toolName}`)

          // Force OpenRouter free model for now
          const provider = 'openrouter' as const
          const headers: Record<string, string> = { 'Content-Type': 'application/json' }
          let url = ''
          const body: Record<string, unknown> = {
            model: 'openai/gpt-oss-20b:free',
            messages: [
              { role: 'system', content: tool.systemPrompt },
              { role: 'user', content: tool.userPromptTemplate.replace('{userInput}', userInput) },
            ],
            temperature: quality === 'quick' ? 0.5 : quality === 'comprehensive' ? 0.8 : 0.7,
            max_tokens: quality === 'quick' ? 2000 : quality === 'comprehensive' ? 6000 : 4000,
            stream: true,
          }

          url = 'https://openrouter.ai/api/v1/chat/completions'
          headers['Authorization'] = `Bearer ${process.env.OPENROUTER_API_KEY || ''}`
          headers['HTTP-Referer'] = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
          headers['X-Title'] = 'Valnix AI Platform'

          const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
          if (!res.ok) {
            let detail: unknown
            try { detail = await res.json() } catch { detail = await res.text() }
            throw new Error(`${provider} error ${res.status}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`)
          }

          write({ type: 'progress', stage: 'generating', message: 'Generating insights...' })

          const reader = res.body?.getReader()
          const decoder = new TextDecoder()
          if (!reader) throw new Error('No upstream reader')

          // parse SSE: lines starting with "data:"
          let buffer = ''
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            const parts = buffer.split('\n')
            buffer = parts.pop() || ''
            for (const line of parts) {
              const trimmed = line.trim()
              if (!trimmed.startsWith('data:')) continue
              const data = trimmed.slice(5).trim()
              if (!data || data === '[DONE]') continue
              try {
                const json = JSON.parse(data)
                const delta = json.choices?.[0]?.delta?.content || json.choices?.[0]?.message?.content || ''
                if (delta) {
                  fullContent += delta
                  write({ type: 'content', data: delta })
                }
              } catch {
                // ignore malformed chunk
              }
            }
          }

          // Persist best-effort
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

          // Increment already performed early; no-op here (left for clarity)
          // No additional increment needed; already consumed one at start.

          await supabase
            .from('analytics_events')
            .insert({
              user_id: user.id,
              event_type: 'generation_completed',
              tool_name: toolName,
              metadata: { analysis_id: analysisId, output_length: fullContent.length, quality },
              timestamp: new Date().toISOString()
            })

          write({
            type: 'complete',
            analysisId,
            metadata: {
              title: `${toolName.replace('-', ' ')} Analysis`,
              analysisId,
              quality,
              wordCount: fullContent.split(' ').length
            }
          })
        } catch (error) {
          console.error('Streaming error:', error)
          await supabase
            .from('analytics_events')
            .insert({
              user_id: user.id,
              event_type: 'generation_failed',
              tool_name: toolName,
              metadata: { error: error instanceof Error ? error.message : 'Unknown error' },
              timestamp: new Date().toISOString()
            })
          write({ type: 'error', message: error instanceof Error ? error.message : 'Generation failed' })
        } finally {
          controller.close()
        }
      }
    })

    const remainingHeader = dailyLimit === Infinity ? '-1' : String(Math.max(0, remainingUses - 1))
    return new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-RateLimit-Limit': dailyLimit === Infinity ? '-1' : String(dailyLimit),
        'X-RateLimit-Remaining': remainingHeader,
        'X-Plan-Name': planName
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
