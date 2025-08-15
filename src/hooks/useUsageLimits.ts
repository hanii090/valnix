"use client"

// Deprecated direct fetch hook; now proxies to global UsageLimitsProvider context
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'

export function useUsageLimits() {
  const ctx = useUsageLimitsContext()
  return {
    loading: ctx.loading,
    error: ctx.error,
    remaining: ctx.remainingUses,
    dailyLimit: ctx.dailyLimit,
    planName: ctx.planName,
    canUse: ctx.canUse,
    refresh: ctx.refresh,
  }
}
