'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/components/ui/toast'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
// Removed experimental SubscriptionDetailsButton to improve stability.

interface BillingData {
  stats: {
    today: number
    weekTotal: number
    dailyLimit: number
    planName: string
    remainingToday: number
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
        {[1, 2, 3].map((i) => (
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

  return (
    <div className="space-y-6">
      {/* Current Plan */}
  <Card className="p-6 border-white/10 bg-white/5 backdrop-blur-lg">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold mb-2">Current Plan</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant={stats.planName === 'Free' ? 'secondary' : 'default'}>
                  {stats.planName}
                </Badge>
                {stats.planName !== 'Free' && renewDate && (
                  <span className="text-sm text-gray-600">
                    Renews {renewDate.toLocaleDateString()}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600">
                {stats.dailyLimit === Infinity ? 'Unlimited' : stats.dailyLimit} analyses per day
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {stats.planName !== 'Free' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  // For Clerk Billing open user profile or dedicated billing path
                  push({ title: 'Opening billing', description: 'Loading Clerk billing portal…' })
                  window.location.href = '/account' // assumes account page exposes Clerk portal
                }}
              >
                Manage Billing
              </Button>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/pricing'}
            >
              {stats.planName === 'Free' ? 'Upgrade' : 'Change Plan'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Usage Stats */}
  <Card className="p-6 border-white/10 bg-white/5 backdrop-blur-lg">
        <h3 className="text-lg font-semibold mb-4">Usage Statistics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className="text-2xl font-bold text-blue-400">{stats.today}</div>
            <div className="text-sm text-muted-foreground">Today</div>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className="text-2xl font-bold text-green-400">{stats.weekTotal}</div>
            <div className="text-sm text-muted-foreground">This Week</div>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className="text-2xl font-bold text-purple-400">
              {stats.dailyLimit === Infinity ? '∞' : stats.remainingToday}
            </div>
            <div className="text-sm text-muted-foreground">Remaining Today</div>
          </div>
        </div>

        {stats.dailyLimit !== Infinity && (
          <div className="mt-4">
      <div className="flex justify-between text-sm text-muted-foreground mb-1">
              <span>Daily Usage</span>
              <span>{stats.today} / {stats.dailyLimit}</span>
            </div>
      <div className="w-full bg-muted/30 rounded-full h-2">
              <div
        className="bg-gradient-to-r from-brand to-brand-light h-2 rounded-full transition-all"
                style={{
                  width: `${Math.min((stats.today / stats.dailyLimit) * 100, 100)}%`
                }}
              />
            </div>
          </div>
        )}
      </Card>

    </div>
  )
}
