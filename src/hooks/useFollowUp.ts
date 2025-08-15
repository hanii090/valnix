import { useState } from 'react'
import { useAIGeneration } from '@/hooks/useAIGeneration'

interface FollowUpOptions {
  divider?: string
  quality?: 'quick' | 'standard' | 'comprehensive'
}

// Generic follow-up mechanism; caller provides base input key & current markdown
export function useFollowUp<TInput extends Record<string, unknown>>(tool: string, baseKey: keyof TInput) {
  // Dynamic tool key: underlying hook expects specific tool literal; runtime validated earlier.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { generate } = useAIGeneration<TInput, Record<string, unknown>>(tool as any)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function ask(question: string, currentMarkdown: string, originalInput: TInput, opts: FollowUpOptions = {}) {
    setLoading(true)
    setError(null)
    try {
      const payload = { ...originalInput, [baseKey]: `${currentMarkdown}\n\nFollow-up question: ${question}` } as TInput
      const res = await generate(payload, { quality: opts.quality || 'standard' })
      if (!res.ok) throw new Error(res.error || 'Follow-up failed')
      const divider = opts.divider || '\n\n---\n\n'
      return { appended: currentMarkdown + divider + res.data.markdown, followMarkdown: res.data.markdown }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unknown error'
      setError(message)
      throw e
    } finally {
      setLoading(false)
    }
  }

  return { ask, loading, error }
}
