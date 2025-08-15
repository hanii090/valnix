"use client"

import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { useUser, useClerk } from '@clerk/nextjs'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'

interface ClerkUpgradeButtonProps {
  clerkPlanId: string | undefined
  targetLabel?: string
  variant?: 'default' | 'outline'
  size?: 'default' | 'sm' | 'lg'
  className?: string
  disabled?: boolean
}

export function ClerkUpgradeButton({
  clerkPlanId,
  targetLabel = 'Upgrade',
  variant = 'default',
  size = 'default',
  className,
  disabled,
}: ClerkUpgradeButtonProps) {
  const { push } = useToast()
  const { openUserProfile } = useClerk()
  const { isSignedIn } = useUser()
  const [loading, setLoading] = useState(false)

  if (!clerkPlanId) return null

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={className}
      disabled={disabled || loading}
      onClick={() => {
        if (!isSignedIn) {
          push({ title: 'Sign in required', description: 'Create an account to upgrade.', variant: 'error' })
          return
        }
        setLoading(true)
        try {
          push({ title: 'Opening billing', description: 'Loading your billing portal…', variant: 'success' })
          openUserProfile({
            // @ts-ignore experimental or future API shape
            initialScreen: 'billing',
          })
          if (clerkPlanId) {
            try { localStorage.setItem('desired_clerk_plan', clerkPlanId) } catch {}
          }
        } catch (err) {
          console.error('Open billing failed', err)
          push({ title: 'Billing unavailable', description: 'Could not open billing portal.', variant: 'error' })
        } finally {
          setTimeout(() => setLoading(false), 1200)
        }
      }}
    >
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {targetLabel}
    </Button>
  )
}
