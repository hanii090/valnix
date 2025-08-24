'use client'

import { useUser, useClerk } from '@clerk/nextjs'
import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

export function AccountClient() {
  const { user, isSignedIn } = useUser()
  const { openUserProfile } = useClerk()
  const [saving, setSaving] = useState(false)
  const [plans, setPlans] = useState<Array<{ plan_id: string; title: string; public_url: string; created_at: string }>>([])
  const [loadingPlans, setLoadingPlans] = useState(false)

  const primaryEmail = user?.emailAddresses?.[0]?.emailAddress

  const handleOpenPortal = () => openUserProfile?.()

  const refreshSessions = async () => {
    setSaving(true)
    try {
      await fetch('/api/auth/sessions/refresh', { method: 'POST' })
    } catch {}
    setSaving(false)
  }

  const fetchMyPlans = async () => {
    setLoadingPlans(true)
    try {
      const res = await fetch('/api/plans?mine=true&limit=50')
      if (res.ok) {
        const data = await res.json()
        setPlans(data.plans || [])
      }
  } catch {
      // no-op
    } finally {
      setLoadingPlans(false)
    }
  }

  useEffect(() => {
    if (isSignedIn) fetchMyPlans()
  }, [isSignedIn])

  const unpublish = async (slug: string) => {
    const ok = confirm('Unpublish this plan? It will no longer be public.')
    if (!ok) return
    try {
      const res = await fetch(`/api/plans/${slug}`, { method: 'DELETE' })
      if (res.ok) {
        setPlans((prev) => prev.filter((p) => p.public_url !== slug))
      }
    } catch {}
  }

  if (!isSignedIn) return null

  return (
    <div className="space-y-6">
        <Card className="p-6 border-accent/20 bg-accent/10 backdrop-blur-lg">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-1">Profile</h3>
            <p className="text-sm text-muted-foreground">Manage your name and contact details</p>
          </div>
          <Badge variant="secondary">Clerk</Badge>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Full name</div>
            <div className="font-medium">{user?.fullName || user?.firstName || 'User'}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Email</div>
            <div className="font-medium">{primaryEmail}</div>
          </div>
        </div>

        <div className="mt-6">
          <Button onClick={handleOpenPortal}>Edit profile</Button>
        </div>
      </Card>

  <Card className="p-6 border-accent/20 bg-accent/10 backdrop-blur-lg">
        <h3 className="text-lg font-semibold mb-2">Security</h3>
        <p className="text-sm text-muted-foreground mb-4">Manage password and active sessions</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={handleOpenPortal}>Change password</Button>
          <Button variant="outline" onClick={refreshSessions} disabled={saving}>
            {saving ? 'Refreshing…' : 'Refresh sessions'}
          </Button>
        </div>
      </Card>

  <Card className="p-6 border-accent/20 bg-accent/10 backdrop-blur-lg">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold">Published Plans</h3>
          <Badge variant="secondary">Public</Badge>
        </div>
        {loadingPlans ? (
          <div className="space-y-2">
            {[1,2,3].map((i)=> (
              <div key={i} className="h-10 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <p className="text-sm text-muted-foreground">You haven’t published any plans yet.</p>
        ) : (
          <div className="space-y-3">
            {plans.map((p) => (
              <div key={p.plan_id} className="flex items-center justify-between gap-3 border rounded-md p-3">
                <div>
                  <div className="font-medium">{p.title}</div>
                  <div className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleString()}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/plans/${p.public_url}`}>View</Link>
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => unpublish(p.public_url)}>
                    Unpublish
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
