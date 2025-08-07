'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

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
      <Card className="p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </Card>
    )
  }

  if (!stats) {
    return null
  }

  const isNearLimit = stats.remainingToday <= 2 && stats.dailyLimit !== Infinity
  const isAtLimit = stats.remainingToday === 0 && stats.dailyLimit !== Infinity

  return (
    <Card className="p-4">
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-medium text-sm">Daily Usage</h3>
          <span className="text-xs text-gray-500">{stats.planName} Plan</span>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Today</span>
            <span>
              {stats.today} / {stats.dailyLimit === Infinity ? '∞' : stats.dailyLimit}
            </span>
          </div>
          
          {stats.dailyLimit !== Infinity && (
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  isAtLimit ? 'bg-red-500' : isNearLimit ? 'bg-yellow-500' : 'bg-blue-500'
                }`}
                style={{
                  width: `${Math.min((stats.today / stats.dailyLimit) * 100, 100)}%`
                }}
              />
            </div>
          )}
        </div>

        <div className="text-xs text-gray-600 pt-2 border-t space-y-2">
          <div className="flex justify-between">
            <span>This week total:</span>
            <span>{stats.weekTotal}</span>
          </div>
          {stats.dailyLimit !== Infinity && (
            <div className="flex justify-between">
              <span>Remaining today:</span>
              <span className={isNearLimit ? 'text-orange-600' : ''}>
                {stats.remainingToday}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Tools access:</span>
            <span>{stats.toolsAccess} tools</span>
          </div>
          <div className="pt-2">
            <p className="text-xs text-gray-500 mb-1">Available tools:</p>
            <div className="flex flex-wrap gap-1">
              {stats.allowedTools?.map((tool) => (
                <span key={tool} className="text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-700">
                  {tool.replace('-', ' ')}
                </span>
              ))}
            </div>
          </div>
        </div>

        {isAtLimit && onUpgradeClick && (
          <Button 
            onClick={onUpgradeClick}
            size="sm" 
            className="w-full mt-3"
            variant="default"
          >
            Upgrade Plan
          </Button>
        )}
      </div>
    </Card>
  )
}
