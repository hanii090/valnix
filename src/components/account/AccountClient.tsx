'use client'

import { useUser, useClerk } from '@clerk/nextjs'
import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function AccountClient() {
  const { user, isSignedIn } = useUser()
  const { openUserProfile } = useClerk()
  const [saving, setSaving] = useState(false)

  if (!isSignedIn) return null

  const primaryEmail = user?.emailAddresses?.[0]?.emailAddress

  const handleOpenPortal = () => openUserProfile?.()

  const refreshSessions = async () => {
    setSaving(true)
    try {
      await fetch('/api/auth/sessions/refresh', { method: 'POST' })
    } catch {}
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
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

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-2">Security</h3>
        <p className="text-sm text-muted-foreground mb-4">Manage password and active sessions</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={handleOpenPortal}>Change password</Button>
          <Button variant="outline" onClick={refreshSessions} disabled={saving}>
            {saving ? 'Refreshing…' : 'Refresh sessions'}
          </Button>
        </div>
      </Card>
    </div>
  )
}
