'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  AlertTriangle, 
  Zap, 
  Clock,
  ArrowRight,
  Sparkles
} from 'lucide-react'
import { usePlan } from '@/hooks/usePlan'
import { ToolId } from '@/lib/constants'
import Link from 'next/link'

interface UsageLimitWarningProps {
  toolId?: ToolId
  showInHeader?: boolean
  className?: string
}

export function UsageLimitWarning({ toolId, showInHeader = false, className = '' }: UsageLimitWarningProps) {
  const { planName, dailyLimit, remaining, today, loading } = usePlan()
  const [dismissed, setDismissed] = useState(false)

  if (loading || remaining === null || dailyLimit === Infinity) {
    return null
  }

  const usagePercentage = dailyLimit === null || dailyLimit === Infinity ? 0 : Math.round(((today || 0) / dailyLimit) * 100)
  const isLimitReached = remaining <= 0 && dailyLimit !== Infinity && dailyLimit !== null
  const isLowUsage = remaining <= 2 && remaining > 0 && dailyLimit !== Infinity && dailyLimit !== null
  const isHighUsage = usagePercentage >= 80 && remaining > 2

  // Don't show if not approaching limits
  if (!isLimitReached && !isLowUsage && !isHighUsage) {
    return null
  }

  if (dismissed && !isLimitReached) {
    return null
  }

  const getWarningConfig = () => {
    if (isLimitReached) {
      return {
        icon: <AlertTriangle className="w-4 h-4" />,
        title: 'Daily limit reached',
        message: `You've used all ${dailyLimit} generations today. Upgrade for unlimited access.`,
        color: 'red',
        urgent: true
      }
    } else if (isLowUsage) {
      return {
        icon: <Clock className="w-4 h-4" />,
        title: 'Running low on generations',
        message: `Only ${remaining} generations left today. Consider upgrading.`,
        color: 'yellow',
        urgent: false
      }
    } else {
      return {
        icon: <Zap className="w-4 h-4" />,
        title: 'High usage today',
        message: `You've used ${today || 0}/${dailyLimit} generations (${usagePercentage}%). Consider upgrading for unlimited access.`,
        color: 'blue',
        urgent: false
      }
    }
  }

  const config = getWarningConfig()
  
  const colorClasses = {
    red: {
      card: 'bg-red-500/10 border-red-500/30',
      text: 'text-red-300',
      icon: 'text-red-400',
      button: 'bg-red-600 hover:bg-red-700'
    },
    yellow: {
      card: 'bg-yellow-500/10 border-yellow-500/30',
      text: 'text-yellow-300',
      icon: 'text-yellow-400',
      button: 'bg-yellow-600 hover:bg-yellow-700'
    },
    blue: {
      card: 'bg-blue-500/10 border-blue-500/30',
      text: 'text-blue-300',
      icon: 'text-blue-400',
      button: 'bg-blue-600 hover:bg-blue-700'
    }
  }

  const colors = colorClasses[config.color as keyof typeof colorClasses]

  // Compact header version
  if (showInHeader) {
    return (
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${colors.card} border ${className}`}>
        <div className={colors.icon}>
          {config.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-medium ${colors.text}`}>
            {config.title}
          </p>
          {dailyLimit !== Infinity && dailyLimit !== null && (
            <div className="flex items-center gap-2 mt-1">
              <Progress value={usagePercentage} className="h-1 flex-1" />
              <span className={`text-xs ${colors.text}`}>
                {remaining} left
              </span>
            </div>
          )}
        </div>
        {planName === 'free' && (
          <Link href="/pricing?upgrade=1">
            <Button size="sm" variant="outline" className="text-xs">
              Upgrade
            </Button>
          </Link>
        )}
      </div>
    )
  }

  // Full card version
  return (
    <Card className={`p-4 ${colors.card} border backdrop-blur-sm ${className}`}>
      <div className="flex items-start gap-3">
        <div className={`${colors.icon} mt-0.5`}>
          {config.icon}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h4 className={`font-medium text-sm ${colors.text}`}>
              {config.title}
            </h4>
            {!config.urgent && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDismissed(true)}
                className="h-auto p-1 text-xs opacity-60 hover:opacity-100"
              >
                ×
              </Button>
            )}
          </div>
          
          <p className={`text-sm ${colors.text} opacity-90 mb-3`}>
            {config.message}
          </p>

          {/* Progress bar */}
          {dailyLimit !== Infinity && dailyLimit !== null && (
            <div className="mb-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className={colors.text}>Daily Usage</span>
                <span className={colors.text}>
                  {today || 0} / {dailyLimit}
                </span>
              </div>
              <Progress value={usagePercentage} className="h-2" />
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {planName === 'free' && (
              <Link href={`/pricing?upgrade=1${toolId ? `&redirect_url=${encodeURIComponent(`/tools/${toolId}`)}` : ''}`}>
                <Button size="sm" className={`${colors.button} text-white`}>
                  <Sparkles className="w-3 h-3 mr-1" />
                  Upgrade Plan
                </Button>
              </Link>
            )}
            
            {isLimitReached ? (
              <p className={`text-xs ${colors.text} flex items-center gap-1`}>
                <Clock className="w-3 h-3" />
                Resets tomorrow
              </p>
            ) : (
              <Link href="/billing">
                <Button variant="ghost" size="sm" className={`text-xs ${colors.text} hover:bg-white/10`}>
                  View Usage
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
