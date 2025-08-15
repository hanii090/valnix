"use client";
import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'

interface UsageData {
  canUse: boolean | null
  remainingUses: number | null
  dailyLimit: number | null
  planName: string | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

const UsageLimitsContext = createContext<UsageData | undefined>(undefined)

export function UsageLimitsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<UsageData, 'refresh'>>({
    canUse: null,
    remainingUses: null,
    dailyLimit: null,
    planName: null,
    loading: true,
    error: null,
  })

  const load = useCallback(async () => {
    setState(s => ({ ...s, loading: true }))
    try {
      const res = await fetch('/api/usage/check', { cache: 'no-store' })
      if (!res.ok) throw new Error(String(res.status))
      const json = await res.json()
      const d = json.data || json
      setState({
        canUse: d.canUse,
        remainingUses: d.remainingUses,
        dailyLimit: d.dailyLimit,
        planName: d.planName,
        loading: false,
        error: null,
      })
    } catch (e) {
      setState(s => ({ ...s, loading: false, error: 'Failed to load usage' }))
    }
  }, [])

  useEffect(() => { load().catch(()=>{}) }, [load])

  return (
    <UsageLimitsContext.Provider value={{ ...state, refresh: load }}>
      {children}
    </UsageLimitsContext.Provider>
  )
}

export function useUsageLimitsContext() {
  const ctx = useContext(UsageLimitsContext)
  if (!ctx) throw new Error('useUsageLimitsContext must be used within UsageLimitsProvider')
  return ctx
}
