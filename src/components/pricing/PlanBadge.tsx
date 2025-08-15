'use client'

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Crown, 
  Zap, 
  Settings, 
  TrendingUp, 
  ChevronDown,
  Sparkles 
} from 'lucide-react'
import { usePlan } from '@/hooks/usePlan'
import { PLAN_LIMITS } from '@/lib/constants'
import Link from 'next/link'

interface PlanBadgeProps {
  showDropdown?: boolean
  compact?: boolean
  className?: string
}

export function PlanBadge({ showDropdown = true, compact = false, className = '' }: PlanBadgeProps) {
  const { planName, remaining, dailyLimit, loading } = usePlan()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || loading) {
    return (
      <Badge variant="secondary" className={`animate-pulse ${className}`}>
        <div className="w-12 h-3 bg-muted/30 rounded"></div>
      </Badge>
    )
  }

  const currentPlan = PLAN_LIMITS[planName as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free
  
  const getPlanIcon = () => {
    switch (planName.toLowerCase()) {
      case 'plus': return <Crown className="w-3 h-3" />
      case 'pro': return <Zap className="w-3 h-3" />
      default: return <Sparkles className="w-3 h-3" />
    }
  }

  const getPlanColor = () => {
    switch (planName.toLowerCase()) {
      case 'plus': return 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black'
      case 'pro': return 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  const isLowUsage = remaining !== null && remaining <= 2 && dailyLimit !== Infinity
  const isLimitReached = remaining !== null && remaining <= 0 && dailyLimit !== Infinity

  if (!showDropdown) {
    return (
      <Badge className={`${getPlanColor()} ${className} flex items-center gap-1`}>
        {getPlanIcon()}
        {currentPlan.name}
        {compact && !isLimitReached && remaining !== null && dailyLimit !== Infinity && (
          <span className="opacity-70">({remaining} left)</span>
        )}
      </Badge>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className={`h-auto p-2 ${className}`}
        >
          <Badge className={`${getPlanColor()} flex items-center gap-1 ${isLowUsage || isLimitReached ? 'animate-pulse' : ''}`}>
            {getPlanIcon()}
            {currentPlan.name}
            {!compact && (
              <ChevronDown className="w-3 h-3 ml-1" />
            )}
          </Badge>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-56">
        {/* Plan Info */}
        <div className="px-2 py-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">{currentPlan.name} Plan</span>
            <Badge variant="outline" className="text-xs">
              {planName === 'free' ? 'Free' : 'Paid'}
            </Badge>
          </div>
          
          {/* Usage Stats */}
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Daily usage:</span>
              <span className={isLimitReached ? 'text-red-400 font-medium' : isLowUsage ? 'text-yellow-400' : ''}>
                {remaining === null || dailyLimit === null ? '...' : `${dailyLimit - (remaining || 0)} / ${dailyLimit === Infinity ? '∞' : dailyLimit}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tools access:</span>
              <span>{currentPlan.toolsAccess} tools</span>
            </div>
          </div>

          {/* Warning */}
          {(isLowUsage || isLimitReached) && (
            <div className={`mt-2 p-2 rounded text-xs ${isLimitReached ? 'bg-red-500/10 text-red-300 border border-red-500/20' : 'bg-yellow-500/10 text-yellow-300 border border-yellow-500/20'}`}>
              {isLimitReached ? 'Daily limit reached' : `Only ${remaining} generations left`}
            </div>
          )}
        </div>

        <DropdownMenuSeparator />

        {/* Actions */}
        <DropdownMenuItem asChild>
          <Link href="/billing" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            View Usage Stats
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link href="/account" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Manage Account
          </Link>
        </DropdownMenuItem>

        {planName === 'free' && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/pricing?upgrade=1" className="flex items-center gap-2 text-brand">
                <Crown className="w-4 h-4" />
                Upgrade Plan
              </Link>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
