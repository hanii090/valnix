'use client'

import { Suspense, useMemo, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'
import { PlanGateGuard } from '@/components/pricing/PlanGateGuard'
import { UsageLimitWarning } from '@/components/pricing/UsageLimitWarning'
import { ToolId } from '@/lib/constants'
import { useToast } from '@/components/ui/toast'
import React from 'react'

import { CompetitorAnalysisTool } from '@/components/tools/competitor-analysis/CompetitorAnalysisTool'
import { MarketValidationTool } from '@/components/tools/market-validation/MarketValidationTool'
import { IdeaRefinerTool } from '@/components/tools/idea-refiner/IdeaRefinerTool'
import { PitchGeneratorTool } from '@/components/tools/pitch-generator/PitchGeneratorTool'
import { PitchDeckBuilderTool } from '@/components/tools/pitch-deck-builder/PitchDeckBuilderTool'
import { PlanComparatorTool } from '@/components/tools/plan-comparator/PlanComparatorTool'

type Props = {
  toolName: ToolId
}

export function ToolPageClient({ toolName }: Props) {
  const { isSignedIn } = useUser()
  const router = useRouter()
  const { push } = useToast()

  // Client-side guard (server already redirects)
  if (!isSignedIn) {
    router.replace(`/auth/sign-in?redirect_url=${encodeURIComponent(`/tools/${toolName}`)}`)
  }
  // Listen for global fetch errors tagged with ref id via custom event
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as { message: string }
  push({ title: 'Generation Failed', description: detail.message, variant: 'error' })
    }
    window.addEventListener('valnix:ai-error', handler)
    return () => window.removeEventListener('valnix:ai-error', handler)
  }, [push])

  const content = useMemo(() => {
    switch (toolName) {
      case 'competitor-analysis':
        return <CompetitorAnalysisTool />
      case 'market-validation':
        return <MarketValidationTool />
      case 'idea-refiner':
        return <IdeaRefinerTool />
      case 'pitch-generator':
        return <PitchGeneratorTool />
      case 'pitch-deck-builder':
        return <PitchDeckBuilderTool />
      case 'plan-comparator':
        return <PlanComparatorTool />
      // Placeholders for not-yet-implemented tools
      default:
        return (
          <Card className="p-8">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-500 mt-1" />
              <div>
                <h3 className="text-lg font-semibold">Unknown tool</h3>
                <p className="text-sm text-muted-foreground">The requested tool &quot;{toolName}&quot; is not recognized.</p>
              </div>
            </div>
          </Card>
        )
    }
  }, [toolName])

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      {/* Usage Warning */}
      <div className="mb-6">
        <UsageLimitWarning toolId={toolName} />
      </div>

      {/* Plan Gating */}
      <PlanGateGuard toolId={toolName}>
        <Suspense fallback={
          <div className="min-h-[60vh] flex items-center justify-center px-4">
            <div className="w-full max-w-2xl space-y-3">
              <div className="h-28 rounded-2xl bg-muted/10 animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="h-24 rounded-2xl bg-muted/10 animate-pulse" />
                <div className="h-24 rounded-2xl bg-muted/10 animate-pulse" />
                <div className="h-24 rounded-2xl bg-muted/10 animate-pulse" />
              </div>
              <div className="h-40 rounded-2xl bg-muted/10 animate-pulse" />
            </div>
          </div>
        }>
          {content}
        </Suspense>
      </PlanGateGuard>
    </div>
  )
}

export default ToolPageClient
