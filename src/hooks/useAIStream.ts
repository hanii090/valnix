'use client'

import { useCallback, useRef, useState } from 'react'

type Quality = 'quick' | 'standard' | 'comprehensive' | 'high' | 'premium'

export type StreamEvent =
  | { type: 'progress'; stage: string; message?: string }
  | { type: 'content'; data: string }
  | { type: 'complete'; analysisId: string; metadata?: Record<string, unknown> }
  | { type: 'error'; message: string }

interface StreamMeta {
  rateLimitRemaining?: number | null
  rateLimitLimit?: number | null
  planName?: string | null
}

export function useAIStream() {
  const controllerRef = useRef<AbortController | null>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stage, setStage] = useState<string>('idle')
  const [meta, setMeta] = useState<StreamMeta>({})

  const start = useCallback(
    async (
      toolName: string,
      userInput: string,
      options?: { quality?: Quality; onChunk?: (chunk: string) => void; onComplete?: (info: { analysisId: string | null; meta: StreamMeta }) => void }
    ) => {
      setIsStreaming(true)
      setError(null)
      setStage('starting')
  setMeta({})

      const abort = new AbortController()
      controllerRef.current = abort

      try {
        const res = await fetch('/api/ai/generate-stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            toolName,
            userInput,
            quality: options?.quality || 'standard',
          }),
          signal: abort.signal,
        })

        if (!res.ok || !res.body) {
          const msg = `Failed to start stream: ${res.status}`
          setError(msg)
          setIsStreaming(false)
          return { ok: false as const, error: msg }
        }

        // Capture rate limit headers if present
        const limitHeader = res.headers.get('X-RateLimit-Limit')
        const remainingHeader = res.headers.get('X-RateLimit-Remaining')
        const planHeader = res.headers.get('X-Plan-Name')
        setMeta({
          rateLimitLimit: limitHeader ? (limitHeader === '-1' ? null : Number(limitHeader)) : null,
          rateLimitRemaining: remainingHeader ? (remainingHeader === '-1' ? null : Number(remainingHeader)) : null,
          planName: planHeader || null
        })

        const reader = res.body.getReader()
        const decoder = new TextDecoder()

        let completeInfo: { analysisId: string } | null = null

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const text = decoder.decode(value, { stream: true })

          const lines = text
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)

          for (const line of lines) {
            try {
              const evt = JSON.parse(line) as StreamEvent
              if (evt.type === 'progress') {
                setStage(evt.stage)
              } else if (evt.type === 'content') {
                options?.onChunk?.(evt.data)
              } else if (evt.type === 'complete') {
                completeInfo = { analysisId: evt.analysisId }
              } else if (evt.type === 'error') {
                setError(evt.message)
              }
            } catch {
              // ignore malformed lines
            }
          }
        }

        // Use latest headers captured in state
        setIsStreaming(false)
        options?.onComplete?.({ analysisId: completeInfo?.analysisId || null, meta: {
          rateLimitLimit: limitHeader ? (limitHeader === '-1' ? null : Number(limitHeader)) : null,
          rateLimitRemaining: remainingHeader ? (remainingHeader === '-1' ? null : Number(remainingHeader)) : null,
          planName: planHeader || null
        } })
  return { ok: true as const, complete: completeInfo }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Stream failed'
        setError(msg)
        setIsStreaming(false)
        return { ok: false as const, error: msg }
      }
    },
    []
  )

  const cancel = useCallback(() => {
    controllerRef.current?.abort()
    setIsStreaming(false)
  }, [])

  return { start, cancel, isStreaming, error, stage, meta }
}
