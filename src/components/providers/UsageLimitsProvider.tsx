"use client"
import React, { createContext, useContext, ReactNode } from 'react'

interface UsageData {
  canUse: boolean
  remainingUses: number
  dailyLimit: number
  planName: string
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

const UsageLimitsContext = createContext<UsageData | undefined>(undefined)

export function UsageLimitsProvider({ children }: { children: ReactNode }) {
  const value: UsageData = {
    canUse: true,
    remainingUses: 9999,
    dailyLimit: 9999,
    planName: 'free',
    loading: false,
    error: null,
    refresh: async () => {}
  }
  return <UsageLimitsContext.Provider value={value}>{children}</UsageLimitsContext.Provider>
}

export function useUsageLimitsContext() {
  const ctx = useContext(UsageLimitsContext)
  if (!ctx) throw new Error('useUsageLimitsContext must be used within UsageLimitsProvider')
  return ctx
}
