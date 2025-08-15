"use client"
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { useCallback } from 'react'

export function usePlan() {
  const ctx = useUsageLimitsContext()
  const isToolAllowed = useCallback((toolId: string) => {
    if (!ctx.allowedTools) return true // assume allowed until loaded
    return ctx.allowedTools.includes(toolId)
  }, [ctx.allowedTools])
  return {
    planName: ctx.planName?.toLowerCase() || 'free',
    loading: ctx.loading,
    dailyLimit: ctx.dailyLimit,
    remaining: ctx.remainingUses,
    allowedTools: ctx.allowedTools || [],
    toolsAccess: ctx.toolsAccess ?? 0,
    today: ctx.today,
    weekTotal: ctx.weekTotal,
    isToolAllowed,
    refresh: ctx.refresh,
  }
}
