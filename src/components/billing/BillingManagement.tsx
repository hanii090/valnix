'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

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
  const [actionLoading, setActionLoading] = useState<string | null>(null)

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

  const handleBillingPortal = async () => {
    setActionLoading('portal')
    
    try {
      const response = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create-portal' })
      })

      const result = await response.json()

      if (response.ok && result.url) {
        window.location.href = result.url
      } else {
        if (response.status === 503) {
          alert('Billing system is currently being configured. Please contact support.')
        } else {
          alert('Unable to access billing portal. Please try again later.')
        }
        console.error('Portal error:', result.error)
      }
    } catch (error) {
      console.error('Portal error:', error)
      alert('Network error. Please try again later.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) {
      return
    }

    setActionLoading('cancel')

    try {
      const response = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel-subscription' })
      })

      if (response.ok) {
        alert('Subscription cancelled successfully')
        fetchBillingData() // Refresh data
      } else {
        const result = await response.json()
        console.error('Cancel error:', result.error)
      }
    } catch (error) {
      console.error('Cancel error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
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
      <Card className="p-6">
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
                onClick={handleBillingPortal}
                disabled={actionLoading === 'portal'}
              >
                {actionLoading === 'portal' ? 'Loading...' : 'Manage Billing'}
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
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Usage Statistics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.today}</div>
            <div className="text-sm text-gray-600">Today</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.weekTotal}</div>
            <div className="text-sm text-gray-600">This Week</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {stats.dailyLimit === Infinity ? '∞' : stats.remainingToday}
            </div>
            <div className="text-sm text-gray-600">Remaining Today</div>
          </div>
        </div>

        {stats.dailyLimit !== Infinity && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Daily Usage</span>
              <span>{stats.today} / {stats.dailyLimit}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all"
                style={{
                  width: `${Math.min((stats.today / stats.dailyLimit) * 100, 100)}%`
                }}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Billing Actions */}
      {stats.planName !== 'Free' && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Billing Actions</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 border rounded-lg">
              <div>
                <div className="font-medium">Manage Subscription</div>
                <div className="text-sm text-gray-600">
                  Update payment method, download invoices, and more
                </div>
              </div>
              <Button
                variant="outline"
                onClick={handleBillingPortal}
                disabled={actionLoading === 'portal'}
              >
                {actionLoading === 'portal' ? 'Loading...' : 'Open Portal'}
              </Button>
            </div>

            <div className="flex justify-between items-center p-3 border rounded-lg border-red-200">
              <div>
                <div className="font-medium text-red-600">Cancel Subscription</div>
                <div className="text-sm text-gray-600">
                  Cancel your subscription and downgrade to the free plan
                </div>
              </div>
              <Button
                variant="outline"
                onClick={handleCancelSubscription}
                disabled={actionLoading === 'cancel'}
                className="border-red-300 text-red-600 hover:bg-red-50"
              >
                {actionLoading === 'cancel' ? 'Cancelling...' : 'Cancel'}
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
