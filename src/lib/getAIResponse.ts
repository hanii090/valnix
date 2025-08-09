/* eslint-disable @typescript-eslint/no-explicit-any */
// Unified AI response utility for Valnix
// - Production: default Together AI GPT-5 Mini with fallback to LLaMA Turbo
// - Development: OpenRouter free tier model
// - Consistent return shape across providers

type Quality = 'quick' | 'standard' | 'comprehensive'

type Provider = 'together' | 'openrouter'

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'
const TOGETHER_API_URL = 'https://api.together.xyz/v1/chat/completions'

interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string
}

function pickProvider(): Provider {
  if (process.env.NODE_ENV !== 'production') return 'openrouter'
  return 'together'
}

function getModel(provider: Provider, tryFallback = false): string {
  if (provider === 'together') {
    // Primary: GPT-5 Mini (as requested)
    if (!tryFallback) return 'gpt-5-mini'
    // Fallback: open-source turbo model on Together
    return 'meta-llama/llama-3.1-70b-instruct-turbo'
  }
  // Dev free-tier on OpenRouter
  return 'openrouter/free/gpt-3.5'
}

function qualityConfig(quality: Quality) {
  switch (quality) {
    case 'quick':
      return { temperature: 0.4, max_tokens: 1200 }
    case 'comprehensive':
      return { temperature: 0.8, max_tokens: 6000 }
    case 'standard':
    default:
      return { temperature: 0.7, max_tokens: 3000 }
  }
}

function commonHeaders(provider: Provider): Record<string, string> {
  if (provider === 'together') {
    return {
      Authorization: `Bearer ${process.env.TOGETHER_API_KEY || ''}`,
      'Content-Type': 'application/json'
    }
  }
  return {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY || ''}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    'X-Title': 'Valnix AI Platform'
  }
}

async function callProvider(provider: Provider, body: Record<string, any>) {
  const url = provider === 'together' ? TOGETHER_API_URL : OPENROUTER_API_URL
  const headers = commonHeaders(provider)
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  return res
}

function normalizeResponse(json: any) {
  const content = json?.choices?.[0]?.message?.content || json?.choices?.[0]?.text || ''
  return {
    markdown: content as string,
    rawJson: json
  }
}

export async function getAIResponse(toolName: string, userInput: string, quality: Quality = 'standard') {
  if (!toolName) throw new Error('toolName is required')
  if (!userInput || userInput.trim().length < 4) throw new Error('userInput is too short')

  const provider = pickProvider()
  const { temperature, max_tokens } = qualityConfig(quality)

  const messages: Message[] = [
    { role: 'system', content: `You are Valnix AI assisting with the ${toolName.replace(/-/g, ' ')} tool. Respond in polished Markdown.` },
    { role: 'user', content: userInput }
  ]

  // Primary attempt
  const primaryModel = getModel(provider, false)
  const body: any = {
    model: primaryModel,
    messages,
    temperature,
    max_tokens,
    stream: false
  }

  try {
    const res = await callProvider(provider, body)
    if (!res.ok) throw new Error(`${provider} error ${res.status}`)
    const json = await res.json()
    const normalized = normalizeResponse(json)
    return { ...normalized, provider }
  } catch {
    // Fallback behavior
    try {
      if (provider === 'together') {
        // Try Together fallback model
        const fallbackBody = { ...body, model: getModel('together', true) }
        const res = await callProvider('together', fallbackBody)
        if (!res.ok) throw new Error(`together-fallback error ${res.status}`)
        const json = await res.json()
        const normalized = normalizeResponse(json)
        return { ...normalized, provider: 'together' as const }
      } else {
        // If OpenRouter dev call failed, try a permissive auto free model
        const res = await callProvider('openrouter', { ...body, model: 'openrouter/auto' })
        if (!res.ok) throw new Error(`openrouter-fallback error ${res.status}`)
        const json = await res.json()
        const normalized = normalizeResponse(json)
        return { ...normalized, provider: 'openrouter' as const }
      }
    } catch (err2) {
      // As a last resort in development, provide a deterministic fallback
      if (process.env.NODE_ENV !== 'production') {
        const message = (err2 instanceof Error ? err2.message : String(err2))
        return {
          markdown: `# Fallback Response\n\nTool: ${toolName}\n\nInput:\n\n${userInput}\n\nNote: Using local fallback due to: ${message}`,
          rawJson: { error: message, fallback: true, toolName, quality },
          provider
        }
      }
      throw err2
    }
  }
}

export type { Quality as AIQuality }
