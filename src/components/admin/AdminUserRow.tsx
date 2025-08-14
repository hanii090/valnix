"use client";

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface Props {
  userId: string
  planName: 'Free' | 'Starter' | 'Pro' | 'Plus' | 'Business'
  createdAt?: string
  renewAt?: string | null
}

const PLAN_OPTIONS = ['Free', 'Pro', 'Plus'] as const // Starter & Business hidden (legacy)

export function AdminUserRow({ userId, planName, createdAt, renewAt }: Props) {
  const normalized = (() => {
    if (planName === 'Starter') return 'Pro'
    if (planName === 'Business') return 'Plus'
    return planName
  })()
  const [selected, setSelected] = useState<typeof PLAN_OPTIONS[number]>(normalized as typeof PLAN_OPTIONS[number])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId, planName: selected.toLowerCase(), interval: 'month', prorate: true })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update plan')
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
          {userId.slice(-2).toUpperCase()}
        </div>
        <div>
          <p className="font-medium">{userId}</p>
          {createdAt && (
            <p className="text-sm text-muted-foreground">Joined {new Date(createdAt).toLocaleDateString()}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Badge variant={planName === 'Free' ? 'secondary' : 'default'}>
          {planName}
        </Badge>

        {renewAt && (
          <p className="text-sm text-muted-foreground">
            Renews {new Date(renewAt).toLocaleDateString()}
          </p>
        )}

        <select
          className="border rounded-md px-2 py-1 text-sm"
          value={selected}
          onChange={(e) => setSelected(e.target.value as typeof PLAN_OPTIONS[number])}
        >
          {PLAN_OPTIONS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <Button size="sm" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </div>

      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
    </div>
  )
}
