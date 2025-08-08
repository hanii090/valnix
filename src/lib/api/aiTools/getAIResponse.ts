/* eslint-disable @typescript-eslint/no-explicit-any */
import { AI_TOOLS } from '@/lib/openrouter'

type Provider = 'openrouter' | 'together'

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'
const TOGETHER_API_URL = 'https://api.together.xyz/v1/chat/completions'

function pickProvider(): Provider {
  // Dev default to OpenRouter free models
  if (process.env.NODE_ENV !== 'production') return 'openrouter'
  // Prod prefer OpenRouter if key exists, else Together
  if (process.env.OPENROUTER_API_KEY) return 'openrouter'
  return 'together'
}

export async function getAIResponse(toolName: string, userInput: string, quality: 'quick' | 'standard' | 'comprehensive' = 'standard') {
  const tool = AI_TOOLS[toolName]
  if (!tool) throw new Error(`Unknown tool: ${toolName}`)

  const qualityEnhancements = {
    quick: { maxTokens: 2000, temperature: 0.5, enhancement: '' },
    standard: { maxTokens: 4000, temperature: 0.7, enhancement: '' },
    comprehensive: { maxTokens: 6000, temperature: 0.8, enhancement: '' },
  } as const
  const qc = qualityEnhancements[quality]

  const messages = [
    { role: 'system', content: tool.systemPrompt },
    { role: 'user', content: tool.userPromptTemplate.replace('{userInput}', userInput) },
  ]

  const provider = pickProvider()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  const body: any = {
    model: tool.model,
    messages,
    temperature: qc.temperature,
    max_tokens: qc.maxTokens,
    stream: false,
  }

  try {
    if (provider === 'openrouter') {
      headers['Authorization'] = `Bearer ${process.env.OPENROUTER_API_KEY || ''}`
      headers['HTTP-Referer'] = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      headers['X-Title'] = 'Valnix AI Platform'
      // Use free model in dev if not specified
      if (process.env.NODE_ENV !== 'production') {
        body.model = 'openrouter/free/gpt-3.5'
      }
      const res = await fetch(OPENROUTER_API_URL, { method: 'POST', headers, body: JSON.stringify(body) })
      if (!res.ok) throw new Error(`OpenRouter error ${res.status}`)
      const json = await res.json()
      const markdown = json.choices?.[0]?.message?.content || ''
      return { markdown, rawJson: json }
    } else {
      // Together fallback (Claude Sonnet proxy)
      headers['Authorization'] = `Bearer ${process.env.TOGETHER_API_KEY || ''}`
      body.model = 'anthropic/claude-3.5-sonnet'
      const res = await fetch(TOGETHER_API_URL, { method: 'POST', headers, body: JSON.stringify(body) })
      if (!res.ok) throw new Error(`Together error ${res.status}`)
      const json = await res.json()
      const markdown = json.choices?.[0]?.message?.content || ''
      return { markdown, rawJson: json }
    }
  } catch (e) {
    // If primary fails in prod, try the other provider once
    if (process.env.NODE_ENV === 'production') {
      try {
        if (provider === 'openrouter') {
          const res = await fetch(TOGETHER_API_URL, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${process.env.TOGETHER_API_KEY || ''}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ ...body, model: 'anthropic/claude-3.5-sonnet' })
          })
          const json = await res.json()
          const markdown = json.choices?.[0]?.message?.content || ''
          return { markdown, rawJson: json, provider: 'together' }
        } else {
          const res = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY || ''}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
              'X-Title': 'Valnix AI Platform',
            },
            body: JSON.stringify(body)
          })
          const json = await res.json()
          const markdown = json.choices?.[0]?.message?.content || ''
          return { markdown, rawJson: json, provider: 'openrouter' }
        }
      } catch (_) {
        throw e
      }
    }
    throw e
  }
}
