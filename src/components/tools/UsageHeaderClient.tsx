'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { History, AlertTriangle, Crown, Sparkles } from 'lucide-react'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useToast } from '@/components/ui/toast'

interface UsageHeaderClientProps {
  toolName?: string
  showUsageWarning?: boolean
}

export default function UsageHeaderClient({ toolName, showUsageWarning = true }: UsageHeaderClientProps) {
  const { remainingUses, dailyLimit, loading, planName, today } = useUsageLimitsContext()
  const sp = useSearchParams()
  const router = useRouter()
  const { push } = useToast()
  
  useEffect(() => {
    if (sp.get('upgraded') === '1') {
      push({ 
        title: 'Plan Upgraded', 
        description: `You are now on the ${planName || 'new'} plan. Enjoy increased limits!`, 
        variant: 'success' 
      })
      const params = new URLSearchParams(Array.from(sp.entries()).filter(([k]) => k !== 'upgraded'))
      const qs = params.toString()
      router.replace(qs ? `/tools?${qs}` : '/tools')
    }
  }, [sp, router, push, planName])

  const remaining = remainingUses ?? 0
  const limit = dailyLimit === Infinity ? '∞' : (dailyLimit || 0)
  const usagePercentage = dailyLimit === Infinity ? 0 : Math.round(((today || 0) / (dailyLimit || 1)) * 100)
  const isLimitReached = remaining <= 0 && dailyLimit !== Infinity
  const isLowUsage = remaining <= 3 && remaining > 0 && dailyLimit !== Infinity

  return (
    <div className="space-y-4">
      {/* Usage Warning Card */}
      {showUsageWarning && (isLimitReached || isLowUsage) && (
        <Card className={`p-4 border ${
          isLimitReached 
            ? 'bg-red-500/10 border-red-500/30' 
            : 'bg-yellow-500/10 border-yellow-500/30'
        } backdrop-blur-sm`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className={`w-5 h-5 ${
                isLimitReached ? 'text-red-400' : 'text-yellow-400'
              }`} />
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={planName === 'free' ? 'secondary' : 'default'} className="text-xs">
                    {planName === 'free' ? 'Free Plan' : 'Premium'}
                  </Badge>
                  <span className={`text-sm font-medium ${
                    isLimitReached ? 'text-red-300' : 'text-yellow-300'
                  }`}>
                    {isLimitReached 
                      ? 'Daily limit reached' 
                      : `${remaining} generations remaining`
                    }
                  </span>
                </div>
                
                {dailyLimit !== Infinity && (
                  <div className="flex items-center gap-2">
                    <Progress 
                      value={usagePercentage} 
                      className="h-2 flex-1 max-w-40"
                    />
                    <span className={`text-xs ${
                      isLimitReached ? 'text-red-300' : 'text-yellow-300'
                    }`}>
                      {today || 0} / {dailyLimit}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {planName === 'free' && (
              <div className="flex items-center gap-2">
                <Link href={`/pricing?upgrade=1${toolName ? `&redirect_url=${encodeURIComponent(`/tools/${toolName}`)}` : ''}`}>
                  <Button size="sm" className="bg-gradient-to-r from-brand to-brand/80 text-black hover:from-brand/90 hover:to-brand/70">
                    <Crown className="w-3 h-3 mr-1" />
                    Upgrade
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {isLimitReached && (
            <div className="mt-3 pt-3 border-t border-red-500/20">
              <p className="text-xs text-red-300 mb-2">
                Your daily limit has been reached. Choose an option below:
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="text-xs h-7">
                  Wait until tomorrow
                </Button>
                {planName === 'free' && (
                  <Link href="/pricing?upgrade=1">
                    <Button size="sm" className="text-xs h-7 bg-gradient-to-r from-brand to-brand/80 text-black">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Get Unlimited Access
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-3">
            Tools 
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-brand/10 text-brand border border-brand/30">
              Beta
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Pick a tool to start generating or explore advanced capabilities.
          </p>
          <div className="mt-2 text-xs text-muted-foreground">
            {loading ? 'Loading usage...' : (
              <span>
                Remaining today: <span className="font-medium text-foreground">{remaining}</span> / {limit} 
                &middot; Plan: <span className="font-medium capitalize">{planName || 'Free'}</span>
                {planName === 'free' && (
                  <>
                    &middot; <Link href="/pricing?upgrade=1" className="text-brand hover:underline">Upgrade for unlimited</Link>
                  </>
                )}
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/tools/recent" className="inline-flex items-center gap-2">
              <History className="w-4 h-4" />
              Recent Activity
            </Link>
          </Button>
          
          {planName === 'free' && !isLimitReached && (
            <Link href="/pricing?upgrade=1">
              <Button variant="outline" size="sm" className="text-xs">
                <Crown className="w-3 h-3 mr-1" />
                Upgrade
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
