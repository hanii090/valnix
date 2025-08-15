"use client";
import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react'
import { useToast } from '@/components/ui/toast'

interface UsageData {
  canUse: boolean | null
  remainingUses: number | null
  dailyLimit: number | null
  planName: string | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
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
    loading: true,
    error: null,
  })
  const prevRemainingRef = useRef<number | null>(null)
  const lastDeltaRef = useRef<number | null>(null)
  const { push } = useToast()

  const load = useCallback(async () => {
    setState(s => ({ ...s, loading: true }))
    try {
      const res = await fetch('/api/usage/check', { cache: 'no-store' })
      if (!res.ok) throw new Error(String(res.status))
      const json = await res.json()
      const d = json.data || json
      const newRemaining = d.remainingUses as number | null
      const prevRemaining = prevRemainingRef.current
      if (typeof prevRemaining === 'number' && typeof newRemaining === 'number' && newRemaining < prevRemaining) {
        lastDeltaRef.current = newRemaining - prevRemaining
        push({
          title: 'Usage Updated',
          description: `${newRemaining} / ${d.dailyLimit === Infinity ? '∞' : d.dailyLimit} generations remaining today`,
          variant: newRemaining === 0 ? 'error' : 'default'
        })
      }
      prevRemainingRef.current = newRemaining
      setState({
        canUse: d.canUse,
        remainingUses: d.remainingUses,
        dailyLimit: d.dailyLimit,
        planName: d.planName,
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
