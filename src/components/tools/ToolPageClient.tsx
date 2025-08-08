'use client'

import { Suspense, useMemo } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { AlertCircle, Beaker, BarChart3, FileText, Lightbulb } from 'lucide-react'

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
        return (
          <Card className="p-8">
            <div className="flex items-start space-x-3">
              <Beaker className="w-5 h-5 text-brand mt-1" />
              <div>
                <h3 className="text-lg font-semibold">Coming Soon</h3>
                <p className="text-sm text-muted-foreground">
                  The &quot;{toolName}&quot; tool UI is being finalized. In the meantime, explore other tools below.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/tools/competitor-analysis"><BarChart3 className="w-4 h-4 mr-2" />Competitor Analysis</Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/tools/market-validation"><Lightbulb className="w-4 h-4 mr-2" />Market Validation</Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/tools/business-plan"><FileText className="w-4 h-4 mr-2" />Business Plan</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )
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
