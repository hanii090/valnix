'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Zap } from 'lucide-react'

interface UsageStats {
  today: number
  weekTotal: number
  dailyLimit: number
  planName: string
  remainingToday: number
  toolsAccess: number
  allowedTools: string[]
}

interface UsageTrackerProps {
  onUpgradeClick?: () => void
}

export function UsageTracker({ onUpgradeClick }: UsageTrackerProps) {
  const [stats, setStats] = useState<UsageStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsageStats()
  }, [])

  const fetchUsageStats = async () => {
    try {
      const response = await fetch('/api/usage?type=stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Error fetching usage stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card className="p-5 bg-gradient-to-br from-background to-muted/10 border-muted/40">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-muted rounded w-2/3" />
          <div className="h-3 bg-muted rounded w-1/2" />
          <div className="h-2 bg-muted rounded w-full" />
        </div>
      </Card>
    )
  }

  if (!stats) {
    return null
  }

  const isNearLimit = stats.remainingToday <= 2 && stats.dailyLimit !== Infinity
  const isAtLimit = stats.remainingToday === 0 && stats.dailyLimit !== Infinity
  const isUpgradable = stats.planName.toLowerCase() !== 'plus'

  const percent = stats.dailyLimit === Infinity ? 0 : Math.min((stats.today / stats.dailyLimit) * 100, 100)
  return (
    <Card className="p-5 bg-gradient-to-br from-background to-muted/5 border border-muted/40 backdrop-blur-sm relative overflow-hidden">
      <div className="absolute inset-0 opacity-40 pointer-events-none [mask-image:radial-gradient(circle_at_70%_30%,white,transparent)] bg-[radial-gradient(circle_at_30%_20%,var(--color-brand)_0%,transparent_55%)]" />
      <div className="relative space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">Usage</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted/60 text-muted-foreground">{stats.planName}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <svg width="70" height="70" viewBox="0 0 100 100" className="rotate-[-90deg]">
              <circle cx="50" cy="50" r="42" stroke="hsl(var(--border))" strokeWidth="10" fill="none" />
              {stats.dailyLimit !== Infinity && (
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke={isAtLimit ? '#ef4444' : isNearLimit ? '#f59e0b' : 'var(--color-brand)'}
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray={`${percent * 2.64} 999`}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-[11px] font-medium">
              <span>{stats.today}</span>
              <span className="text-[9px] opacity-60">/ {stats.dailyLimit === Infinity ? '∞' : stats.dailyLimit}</span>
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex justify-between text-xs"><span>Today</span><span>{percent.toFixed(0)}%</span></div>
            <div className="flex justify-between text-xs"><span>Week</span><span>{stats.weekTotal}</span></div>
            {stats.dailyLimit !== Infinity && (
              <div className="flex justify-between text-xs"><span>Remaining</span><span className={isNearLimit ? 'text-orange-500 font-medium' : ''}>{stats.remainingToday}</span></div>
            )}
            <div className="flex justify-between text-xs"><span>Tools</span><span>{stats.toolsAccess}</span></div>
          </div>
        </div>
        {stats.allowedTools?.length > 0 && (
          <div className="pt-2 border-t border-border/40">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-2">Allowed Tools</p>
            <div className="flex flex-wrap gap-1.5">
              {stats.allowedTools.map(t => (
                <span key={t} className="px-2 py-0.5 rounded-full bg-muted/60 text-[10px] text-muted-foreground border border-border/40">
                  {t.replace('-', ' ')}
                </span>
              ))}
            </div>
          </div>
        )}
        {isNearLimit && !isAtLimit && (
          <div className="flex items-center gap-2 text-xs text-yellow-500 bg-yellow-500/10 border border-yellow-500/30 px-2 py-1 rounded-md"><AlertTriangle className="w-3 h-3" /> Near daily limit</div>
        )}
  {isAtLimit && isUpgradable && onUpgradeClick && (
          <Button onClick={onUpgradeClick} size="sm" className="w-full mt-1 flex items-center gap-1" variant="default">
            <Zap className="w-3 h-3" /> Upgrade Plan
          </Button>
        )}
      </div>
    </Card>
  )
}
