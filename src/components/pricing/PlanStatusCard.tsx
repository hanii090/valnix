'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Crown, 
  Zap, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles 
} from 'lucide-react'
import { usePlan } from '@/hooks/usePlan'
import { PLAN_LIMITS } from '@/lib/constants'
import Link from 'next/link'

interface PlanStatusCardProps {
  showUpgradeButton?: boolean
  compact?: boolean
  className?: string
}

export function PlanStatusCard({ showUpgradeButton = true, compact = false, className = '' }: PlanStatusCardProps) {
  const { planName, dailyLimit, remaining, today, weekTotal, loading } = usePlan()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || loading) {
    return (
      <Card className={`p-4 animate-pulse ${className}`}>
        <div className="h-4 bg-muted/30 rounded w-1/3 mb-2"></div>
        <div className="h-3 bg-muted/20 rounded w-2/3"></div>
      </Card>
    )
  }

  const currentPlan = PLAN_LIMITS[planName as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free
  const usagePercentage = dailyLimit === Infinity || dailyLimit === null ? 0 : Math.round(((today || 0) / dailyLimit) * 100)
  const isLimitReached = remaining !== null && remaining <= 0 && dailyLimit !== Infinity && dailyLimit !== null
  const isLowUsage = remaining !== null && remaining <= 2 && dailyLimit !== Infinity && dailyLimit !== null

  const getPlanIcon = (plan: string) => {
    switch (plan.toLowerCase()) {
      case 'plus': return <Crown className="w-4 h-4 text-yellow-500" />
      case 'pro': return <Zap className="w-4 h-4 text-purple-500" />
      default: return <Sparkles className="w-4 h-4 text-blue-500" />
    }
  }

  const getPlanColor = (plan: string) => {
    switch (plan.toLowerCase()) {
      case 'plus': return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30'
      case 'pro': return 'from-purple-500/20 to-pink-500/20 border-purple-500/30'
      default: return 'from-blue-500/20 to-cyan-500/20 border-blue-500/30'
    }
  }

  if (compact) {
    return (
      <Card className={`p-3 border-white/10 bg-white/5 backdrop-blur-sm ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getPlanIcon(planName)}
            <div>
              <p className="font-medium text-sm">{currentPlan.name}</p>
              <p className="text-xs text-muted-foreground">
                {remaining === null ? '...' : remaining} / {dailyLimit === Infinity ? '∞' : dailyLimit} left
              </p>
            </div>
          </div>
          
          {isLimitReached && (
            <AlertTriangle className="w-4 h-4 text-red-500" />
          )}
        </div>
        
                  {dailyLimit !== Infinity && dailyLimit !== null && (
            <div className="mt-2">
              <Progress value={usagePercentage} className="h-1" />
            </div>
          )}
      </Card>
    )
  }

  return (
    <Card className={`p-6 border-white/10 bg-gradient-to-br ${getPlanColor(planName)} backdrop-blur-lg ${className}`}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getPlanIcon(planName)}
            <div>
              <h3 className="font-semibold text-lg">{currentPlan.name} Plan</h3>
              <p className="text-sm text-muted-foreground">
                {currentPlan.toolsAccess} tools • {dailyLimit === Infinity ? 'Unlimited' : `${dailyLimit} daily`} generations
              </p>
            </div>
          </div>

          <Badge variant={planName === 'free' ? 'secondary' : 'default'}>
            {planName === 'free' ? 'Free' : 'Pro'}
          </Badge>
        </div>

        {/* Usage Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-lg bg-white/10 backdrop-blur-sm">
            <div className="text-xl font-bold text-foreground">{today || 0}</div>
            <div className="text-xs text-muted-foreground">Today</div>
          </div>
          
          <div className="text-center p-3 rounded-lg bg-white/10 backdrop-blur-sm">
            <div className="text-xl font-bold text-foreground">{weekTotal || 0}</div>
            <div className="text-xs text-muted-foreground">This Week</div>
          </div>
          
          <div className="text-center p-3 rounded-lg bg-white/10 backdrop-blur-sm">
            <div className="text-xl font-bold text-foreground">
              {remaining === null ? '...' : (dailyLimit === Infinity ? '∞' : remaining)}
            </div>
            <div className="text-xs text-muted-foreground">Remaining</div>
          </div>
        </div>

        {/* Progress Bar */}
        {dailyLimit !== Infinity && dailyLimit !== null && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Daily Usage</span>
              <span className={`font-medium ${isLimitReached ? 'text-red-400' : isLowUsage ? 'text-yellow-400' : 'text-foreground'}`}>
                {today || 0} / {dailyLimit}
              </span>
            </div>
            <Progress 
              value={usagePercentage} 
              className={`h-2 ${isLimitReached ? '[&>div]:bg-red-500' : isLowUsage ? '[&>div]:bg-yellow-500' : ''}`}
            />
          </div>
        )}

        {/* Alert Messages */}
        {isLimitReached && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <p className="text-sm text-red-300">
              Daily limit reached. Upgrade for unlimited generations.
            </p>
          </div>
        )}

        {isLowUsage && !isLimitReached && (
          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-yellow-400" />
            <p className="text-sm text-yellow-300">
              Only {remaining} generations left today.
            </p>
          </div>
        )}

        {/* Upgrade Button */}
        {showUpgradeButton && planName === 'free' && (
          <Link href="/pricing?upgrade=1">
            <Button className="w-full bg-gradient-to-r from-brand to-brand/80 text-black hover:from-brand/90 hover:to-brand/70">
              <Crown className="w-4 h-4 mr-2" />
              Upgrade Plan
            </Button>
          </Link>
        )}

        {/* Plan Features Preview */}
        {planName === 'free' && (
          <div className="pt-2 border-t border-white/10">
            <p className="text-xs text-muted-foreground mb-2">Available in Pro plans:</p>
            <div className="grid grid-cols-2 gap-1 text-xs">
              {['Unlimited generations', 'All tools access', 'Priority support', 'PDF exports'].map((feature, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <div className="w-1 h-1 rounded-full bg-brand"></div>
                  <span className="text-muted-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
