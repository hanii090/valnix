'use client'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useToast } from '@/components/ui/toast'

export function PricingStatusToaster() {
  const sp = useSearchParams()
  const { push } = useToast()
  useEffect(() => {
    const status = sp.get('status')
    if (status === 'success') {
      push({ title: 'Plan updated', description: 'Your subscription change was successful.', variant: 'success' })
    } else if (status === 'cancel') {
      push({ title: 'Checkout canceled', description: 'No changes were made to your plan.' })
    } else if (status === 'error') {
      push({ title: 'Upgrade failed', description: 'Please try again or contact support.', variant: 'error' })
    }
  }, [sp, push])
  return null
}
