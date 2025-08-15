'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/components/ui/toast'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  CreditCard, 
  Crown, 
  Calendar,
  TrendingUp,
  AlertTriangle,
  ExternalLink,
  Settings,
  Sparkles
} from 'lucide-react'
import { PLAN_LIMITS } from '@/lib/constants'
import Link from 'next/link'

interface BillingData {
  stats: {
    today: number
    weekTotal: number
    dailyLimit: number
    planName: string
    remainingToday: number
    allowedTools: string[]
    toolsAccess: number
  }
  subscription: {
    plan_name: string
    renew_at: string | null
  }
}

export function BillingManagement() {
  const [data, setData] = useState<BillingData | null>(null)
  const [loading, setLoading] = useState(true)
  const { push } = useToast()

  useEffect(() => {
    fetchBillingData()
  }, [])

  const fetchBillingData = async () => {
    try {
      const response = await fetch('/api/usage?type=stats')
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error('Error fetching billing data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6 border-white/10 bg-white/5 backdrop-blur-lg">
            <div className="animate-pulse">
              <div className="h-4 bg-muted/40 rounded w-1/4 mb-4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-muted/30 rounded w-3/4"></div>
                <div className="h-3 bg-muted/30 rounded w-1/2"></div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  if (!data) {
    return <div>Error loading billing data</div>
  }

  const { stats, subscription } = data
  const renewDate = subscription.renew_at ? new Date(subscription.renew_at) : null
  const currentPlan = PLAN_LIMITS[stats.planName.toLowerCase() as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free
  const usagePercentage = stats.dailyLimit === Infinity ? 0 : Math.round((stats.today / stats.dailyLimit) * 100)
  const isLimitReached = stats.remainingToday <= 0 && stats.dailyLimit !== Infinity
  const isLowUsage = stats.remainingToday <= 3 && stats.dailyLimit !== Infinity

  const getPlanIcon = (plan: string) => {
    switch (plan.toLowerCase()) {
      case 'plus': return <Crown className="w-5 h-5 text-yellow-500" />
      case 'pro': return <Sparkles className="w-5 h-5 text-purple-500" />
      default: return <CreditCard className="w-5 h-5 text-blue-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Current Plan Overview */}
      <Card className="p-6 border-white/10 bg-white/5 backdrop-blur-lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            {getPlanIcon(stats.planName)}
            <div>
              <h3 className="text-xl font-semibold">{currentPlan.name} Plan</h3>
              <p className="text-sm text-muted-foreground">
                {stats.toolsAccess} tools • {stats.dailyLimit === Infinity ? 'Unlimited' : `${stats.dailyLimit} daily`} generations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={stats.planName === 'Free' ? 'secondary' : 'default'}>
              {stats.planName === 'Free' ? 'Free Plan' : 'Premium'}
            </Badge>
            {stats.planName !== 'Free' && renewDate && (
              <Badge variant="outline">
                <Calendar className="w-3 h-3 mr-1" />
                Renews {renewDate.toLocaleDateString()}
              </Badge>
            )}
          </div>
        </div>

        {/* Plan Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
            <div className="text-2xl font-bold text-blue-400">{stats.dailyLimit === Infinity ? '∞' : stats.dailyLimit}</div>
            <div className="text-xs text-muted-foreground">Daily Generations</div>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
            <div className="text-2xl font-bold text-green-400">{stats.toolsAccess}</div>
            <div className="text-xs text-muted-foreground">Tools Available</div>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
            <div className="text-2xl font-bold text-purple-400">{currentPlan.features.length}</div>
            <div className="text-xs text-muted-foreground">Premium Features</div>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20">
            <div className="text-2xl font-bold text-yellow-400">
              {stats.planName === 'Free' ? '0' : '24/7'}
            </div>
            <div className="text-xs text-muted-foreground">Support Level</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          {stats.planName !== 'Free' && (
            <Button
              variant="outline"
              onClick={() => {
                push({ title: 'Opening billing', description: 'Loading Clerk billing portal…' })
                window.location.href = '/account'
              }}
              className="flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Manage Billing
            </Button>
          )}
          
          <Link href="/pricing">
            <Button variant="outline" className="flex items-center gap-2">
              {stats.planName === 'Free' ? (
                <>
                  <Crown className="w-4 h-4" />
                  Upgrade Plan
                </>
              ) : (
                <>
                  <ExternalLink className="w-4 h-4" />
                  Change Plan
                </>
              )}
            </Button>
          </Link>

          {stats.planName === 'Free' && (
            <Link href="/pricing?upgrade=1">
              <Button className="bg-gradient-to-r from-brand to-brand/80 text-black hover:from-brand/90 hover:to-brand/70 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Upgrade to Pro
              </Button>
            </Link>
          )}
        </div>
      </Card>

      {/* Usage Statistics */}
      <Card className="p-6 border-white/10 bg-white/5 backdrop-blur-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Usage Statistics
          </h3>
          
          {(isLimitReached || isLowUsage) && (
            <Badge variant={isLimitReached ? 'destructive' : 'secondary'} className="flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              {isLimitReached ? 'Limit Reached' : 'Low Usage'}
            </Badge>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className="text-2xl font-bold text-blue-400">{stats.today}</div>
            <div className="text-sm text-muted-foreground">Today</div>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className="text-2xl font-bold text-green-400">{stats.weekTotal}</div>
            <div className="text-sm text-muted-foreground">This Week</div>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className={`text-2xl font-bold ${isLimitReached ? 'text-red-400' : isLowUsage ? 'text-yellow-400' : 'text-purple-400'}`}>
              {stats.dailyLimit === Infinity ? '∞' : stats.remainingToday}
            </div>
            <div className="text-sm text-muted-foreground">Remaining Today</div>
          </div>
        </div>

        {stats.dailyLimit !== Infinity && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Daily Usage Progress</span>
              <span className={isLimitReached ? 'text-red-400 font-medium' : isLowUsage ? 'text-yellow-400' : ''}>
                {stats.today} / {stats.dailyLimit}
              </span>
            </div>
            <Progress 
              value={usagePercentage} 
              className={`h-2 ${isLimitReached ? '[&>div]:bg-red-500' : isLowUsage ? '[&>div]:bg-yellow-500' : ''}`}
            />
            {isLimitReached && (
              <p className="text-sm text-red-300 flex items-center gap-1 mt-2">
                <AlertTriangle className="w-3 h-3" />
                Daily limit reached. Usage resets at midnight.
              </p>
            )}
          </div>
        )}
      </Card>

      {/* Plan Features Comparison */}
      {stats.planName === 'Free' && (
        <Card className="p-6 border-white/10 bg-gradient-to-r from-brand/5 to-brand/10 backdrop-blur-lg border-brand/20">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Crown className="w-5 h-5 text-brand" />
            Upgrade Benefits
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2 text-purple-300">Pro Plan Features</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {PLAN_LIMITS.pro.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2 text-yellow-300">Starter Plan Features</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {PLAN_LIMITS.starter.features.map((feature: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-400"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <Link href="/pricing?upgrade=1">
              <Button className="w-full bg-gradient-to-r from-brand to-brand/80 text-black hover:from-brand/90 hover:to-brand/70">
                <Crown className="w-4 h-4 mr-2" />
                Choose Your Plan
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  )
}
