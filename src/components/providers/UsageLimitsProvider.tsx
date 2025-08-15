"use client";
import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react'
import { useToast } from '@/components/ui/toast'

interface UsageData {
  // Core gating
  canUse: boolean | null
  remainingUses: number | null
  dailyLimit: number | null
  planName: string | null
  // Extended stats
  today: number | null
  weekTotal: number | null
  allowedTools: string[] | null
  toolsAccess: number | null
  // Status
  loading: boolean
  error: string | null
  // Actions
  refresh: () => Promise<void>
  // Telemetry
  previousRemaining?: number | null
  lastDelta?: number | null
}

const UsageLimitsContext = createContext<UsageData | undefined>(undefined)

export function UsageLimitsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<UsageData, 'refresh' | 'previousRemaining' | 'lastDelta'>>({
    canUse: null,
    remainingUses: null,
    dailyLimit: null,
    planName: null,
    today: null,
    weekTotal: null,
    allowedTools: null,
    toolsAccess: null,
    loading: true,
    error: null,
  })
  const prevRemainingRef = useRef<number | null>(null)
  const lastDeltaRef = useRef<number | null>(null)
  const { push } = useToast()

  const load = useCallback(async () => {
    setState(s => ({ ...s, loading: true }))
    try {
      // Use stats endpoint for richer unified payload
      const res = await fetch('/api/usage?type=stats', { cache: 'no-store' })
      if (!res.ok) throw new Error(String(res.status))
      const json = await res.json()
      const stats = json.stats || json.data || {}
      const newRemaining = (stats.remainingToday ?? stats.remainingUses) as number | null
      const prevRemaining = prevRemainingRef.current
      if (typeof prevRemaining === 'number' && typeof newRemaining === 'number' && newRemaining < prevRemaining) {
        lastDeltaRef.current = newRemaining - prevRemaining
        push({
          title: 'Usage Updated',
          description: `${newRemaining} / ${stats.dailyLimit === Infinity ? '∞' : stats.dailyLimit} generations remaining today`,
          variant: newRemaining === 0 ? 'error' : 'default'
        })
      }
      prevRemainingRef.current = newRemaining
      // Derive fallback values for backward compat
      const dailyLimit = stats.dailyLimit ?? stats.daily_limit ?? null
      const planName = stats.planName || stats.plan_name || null
      const remaining = newRemaining
      const canUse = remaining == null || dailyLimit == null ? null : (dailyLimit === Infinity || remaining > 0)
      setState({
        canUse,
        remainingUses: remaining,
        dailyLimit,
        planName,
        today: stats.today ?? null,
        weekTotal: stats.weekTotal ?? null,
        allowedTools: stats.allowedTools ?? null,
        toolsAccess: stats.toolsAccess ?? null,
        loading: false,
        error: null,
      })
    } catch {
      setState(s => ({ ...s, loading: false, error: 'Failed to load usage' }))
    }
  }, [push])

  useEffect(() => { load().catch(()=>{}) }, [load])

  return (
  <UsageLimitsContext.Provider value={{ ...state, refresh: load, previousRemaining: prevRemainingRef.current, lastDelta: lastDeltaRef.current }}>
      {children}
    </UsageLimitsContext.Provider>
  )
}

export function useUsageLimitsContext() {
  const ctx = useContext(UsageLimitsContext)
  if (!ctx) throw new Error('useUsageLimitsContext must be used within UsageLimitsProvider')
  return ctx
}
