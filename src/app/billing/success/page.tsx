'use client'
import { useEffect } from 'react'
import { useSession } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function BillingSuccess() {
  const { session } = useSession()
  const router = useRouter()
  useEffect(() => {
    (async () => {
      try { await session?.reload() } catch {}
      router.replace('/dashboard')
    })()
  }, [session, router])
  return <div className="p-8 text-center text-sm text-muted-foreground">Updating your account...</div>
}
