"use client";
import { useState, useCallback } from 'react'

interface GenerationOptions {
  quality?: 'quick' | 'standard' | 'comprehensive'
}

export interface GenerationResult<TJson> {
  markdown: string
  json: TJson | null
  analysisId: string
  requestId?: string
}

export function useAIGeneration<TInput extends Record<string, unknown>, TJson = unknown>(tool: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<GenerationResult<TJson> | null>(null)

  const generate = useCallback(async (input: TInput, opts?: GenerationOptions) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/ai/${tool}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, quality: opts?.quality || 'standard' })
      })
      let payload: unknown = null
      try { payload = await res.json() } catch { payload = {} }
      const obj = (payload && typeof payload === 'object') ? payload as Record<string, unknown> : {}
      if (!res.ok) {
        const errMsg = (obj.error as string) || `Generation failed (${res.status})`
        const rid = obj.requestId as string | undefined
        throw new Error(rid ? `${errMsg} [ref: ${rid}]` : errMsg)
      }
      const data = obj as unknown as GenerationResult<TJson>
      setResult(data)
      return { ok: true as const, data }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setError(msg)
      return { ok: false as const, error: msg }
    } finally {
      setLoading(false)
    }
  }, [tool])

  return { generate, loading, error, result, setResult }
}
