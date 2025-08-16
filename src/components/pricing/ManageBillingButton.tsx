"use client"
import { Button } from '@/components/ui/button'
import { useClerk, useUser } from '@clerk/nextjs'
import { useState } from 'react'
import { Loader2, CreditCard } from 'lucide-react'
import { useToast } from '@/components/ui/toast'

interface ManageBillingButtonProps {
  className?: string
  size?: 'sm' | 'default' | 'lg'
  variant?: 'outline' | 'default'
}

export function ManageBillingButton({ className, size='default', variant='outline' }: ManageBillingButtonProps) {
  const { openUserProfile } = useClerk()
  const { isSignedIn } = useUser()
  const [loading, setLoading] = useState(false)
  const { push } = useToast()

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={className}
      disabled={loading || !isSignedIn}
      onClick={() => {
        if (!isSignedIn) return
        setLoading(true)
        try {
          openUserProfile({})
        } catch (e) {
          console.error('Manage billing failed', e)
          push({ title: 'Billing portal error', description: 'Unable to open billing portal.', variant: 'error' })
        } finally {
          setTimeout(()=>setLoading(false), 1500)
        }
      }}
    >
      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CreditCard className="mr-2 h-4 w-4" />}
      Manage Billing
    </Button>
  )
}
