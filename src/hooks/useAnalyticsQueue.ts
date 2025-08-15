"use client"
import { useCallback, useEffect, useRef } from 'react'

interface QueuedEvent {
  event_type: string
  tool_id?: string
  metadata?: Record<string, unknown>
  timestamp: number
}

export function useAnalyticsQueue({ flushInterval = 4000, maxBatch = 10 }: { flushInterval?: number; maxBatch?: number } = {}) {
  const queueRef = useRef<QueuedEvent[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const flushingRef = useRef(false)

  const flush = useCallback(async () => {
    if (flushingRef.current) return
    const batch = queueRef.current.splice(0, maxBatch)
    if (!batch.length) return
    flushingRef.current = true
    try {
      await fetch('/api/analytics/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: 'batch', metadata: { events: batch } })
      })
    } catch {
      // Requeue on failure (one retry attempt)
      queueRef.current.unshift(...batch)
    } finally {
      flushingRef.current = false
    }
  }, [maxBatch])

  const schedule = useCallback(() => {
    if (timerRef.current) return
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      flush().catch(()=>{})
      if (queueRef.current.length) schedule()
    }, flushInterval)
  }, [flush, flushInterval])

  const track = useCallback((evt: Omit<QueuedEvent, 'timestamp'>) => {
    queueRef.current.push({ ...evt, timestamp: Date.now() })
    if (queueRef.current.length >= maxBatch) {
      flush().catch(()=>{})
    } else {
      schedule()
    }
  }, [flush, maxBatch, schedule])

  // Flush on unload
  useEffect(() => {
    const handle = () => {
      if (!queueRef.current.length) return
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/analytics/events', new Blob([JSON.stringify({ event_type: 'batch', metadata: { events: queueRef.current } })], { type: 'application/json' }))
      } else {
        // best-effort synchronous flush
        void fetch('/api/analytics/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_type: 'batch', metadata: { events: queueRef.current } }),
          keepalive: true
        }).catch(()=>{})
      }
      queueRef.current = []
    }
    window.addEventListener('beforeunload', handle)
    return () => {
      window.removeEventListener('beforeunload', handle)
      flush().catch(()=>{})
    }
  }, [flush])

  return { track, flush }
}
