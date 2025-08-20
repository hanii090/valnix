"use client"
import React, { createContext, useContext, ReactNode, useCallback, useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { getUsageForUser } from '@/lib/usage'
import { getDailyQuota, normalizePlan } from '@/lib/plan'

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
  const { userId, sessionClaims } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [usage, setUsage] = useState<{ count: number; plan: string }>({ count: 0, plan: 'free' })

  const refresh = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError(null)
    try {
  const planClaim = typeof sessionClaims?.plan === 'string' ? sessionClaims.plan : undefined
  const u = await getUsageForUser(userId, planClaim)
      setUsage(u)
    } catch (e: unknown) {
      console.error('Error fetching usage:', e)
      const msg = typeof e === 'object' && e && 'message' in e ? (e as { message?: string }).message : 'Failed to fetch usage'
      setError(msg ?? null)
    } finally {
      setLoading(false)
    }
  }, [userId, sessionClaims?.plan])

  useEffect(() => {
    if (!userId) return
    refresh()
  }, [userId, refresh])

  const planClaim = typeof sessionClaims?.plan === 'string' ? sessionClaims.plan : undefined
  const planName = normalizePlan(planClaim || usage.plan)
  const dailyLimit = getDailyQuota(planName)
  const remainingUses = Math.max(0, dailyLimit - usage.count)
  const canUse = remainingUses > 0

  const value: UsageData = {
    canUse,
    remainingUses,
    dailyLimit,
    planName,
    loading,
    error,
    refresh
  }
  return <UsageLimitsContext.Provider value={value}>{children}</UsageLimitsContext.Provider>
}

export function useUsageLimitsContext() {
  const ctx = useContext(UsageLimitsContext)
  if (!ctx) throw new Error('useUsageLimitsContext must be used within UsageLimitsProvider')
  return ctx
}
