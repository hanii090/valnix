'use client'

import { Suspense, useMemo } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'

import { CompetitorAnalysisTool } from '@/components/tools/competitor-analysis/CompetitorAnalysisTool'
import { MarketValidationTool } from '@/components/tools/market-validation/MarketValidationTool'
import { BusinessPlanTool } from '@/components/tools/business-plan/BusinessPlanTool'

type Props = {
  toolName: string
}

export function ToolPageClient({ toolName }: Props) {
  const { isSignedIn } = useUser()
  const router = useRouter()

  // Client-side guard (server already redirects)
  if (!isSignedIn) {
    router.replace(`/auth/sign-in?redirect_url=${encodeURIComponent(`/tools/${toolName}`)}`)
  }

  const content = useMemo(() => {
    switch (toolName) {
      case 'competitor-analysis':
        return <CompetitorAnalysisTool />
      case 'market-validation':
        return <MarketValidationTool />
      case 'business-plan':
        return <BusinessPlanTool />
      // Placeholders for not-yet-implemented tools
      case 'pitch-generator':
      case 'idea-refiner':
      case 'pitch-deck-builder':
      case 'plan-comparator':
  // Fallback to Competitor Analysis until these tools are ready
  return <CompetitorAnalysisTool />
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
      <Suspense fallback={<Card className="p-8">Loading tool...</Card>}>
        {content}
      </Suspense>
    </div>
  )
}

export default ToolPageClient
