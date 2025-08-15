"use client"

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { History } from 'lucide-react'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useToast } from '@/components/ui/toast'

export default function UsageHeaderClient() {
  const { remainingUses, dailyLimit, loading, planName } = useUsageLimitsContext()
  const sp = useSearchParams()
  const router = useRouter()
  const { push } = useToast()
  useEffect(() => {
    if (sp.get('upgraded') === '1') {
      push({ title: 'Plan Upgraded', description: `You are now on the ${planName || 'new'} plan. Enjoy increased limits!`, variant: 'success' })
      const params = new URLSearchParams(Array.from(sp.entries()).filter(([k]) => k !== 'upgraded'))
      const qs = params.toString()
      router.replace(qs ? `/tools?${qs}` : '/tools')
    }
  }, [sp, router, push, planName])
  const remaining = remainingUses ?? 0
  const limit = dailyLimit === Infinity ? '∞' : (dailyLimit || 0)
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold flex items-center gap-3">Tools <span className="text-xs font-medium px-2 py-0.5 rounded bg-brand/10 text-brand border border-brand/30">Beta</span></h1>
        <p className="text-sm text-muted-foreground">Pick a tool to start generating or explore advanced capabilities.</p>
        <div className="mt-2 text-xs text-muted-foreground">
          {loading ? 'Loading usage...' : (
            <span>Remaining today: <span className="font-medium text-foreground">{remaining}</span> / {limit} &middot; Plan: <span className="font-medium capitalize">{planName || 'Free'}</span></span>
          )}
        </div>
      </div>
      <Button variant="outline" asChild>
        <Link href="/tools/recent" className="inline-flex items-center gap-2">
          <History className="w-4 h-4" />
          Recent Activity
        </Link>
      </Button>
    </div>
  )
}
