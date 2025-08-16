'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Lock, ArrowRight, Sparkles } from 'lucide-react'
import { usePlan } from '@/hooks/usePlan'
import { TOOLS, PLAN_LIMITS, ToolId } from '@/lib/constants'
import { PLANS, normalizePlan, isToolAllowed as planIsToolAllowed } from '@/lib/plan'
import Link from 'next/link'

interface PlanGateGuardProps {
  toolId: ToolId
  children: React.ReactNode
  showUpgradePrompt?: boolean
}

export function PlanGateGuard({ toolId, children, showUpgradePrompt = true }: PlanGateGuardProps) {
  const { planName, isToolAllowed, loading } = usePlan()
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  const tool = TOOLS.find(t => t.id === toolId)
  const currentPlanId = normalizePlan(planName)
  const currentPlan = PLANS[currentPlanId]

  useEffect(() => {
    if (!loading) {
      setChecking(false)
    }
  }, [loading])

  if (checking || loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-8 h-8 bg-brand/20 rounded-full animate-bounce mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking access permissions...</p>
        </div>
      </div>
    )
  }

  // Check if tool is allowed for current plan
  const hasAccess = isToolAllowed(toolId) || planIsToolAllowed(currentPlanId, toolId, PLAN_LIMITS[currentPlanId].allowedTools)

  if (hasAccess) {
    return <>{children}</>
  }

  // Find which plan includes this tool
  const requiredPlan = (['starter','pro'] as const).find(pid => (PLAN_LIMITS[pid].allowedTools as readonly ToolId[]).includes(toolId)) || 'starter'
  const requiredPlanDetails = PLAN_LIMITS[requiredPlan]

  if (!showUpgradePrompt) {
    return null
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <Card className="max-w-2xl w-full p-8 text-center space-y-6 border-white/10 bg-white/5 backdrop-blur-lg">
        {/* Lock Icon */}
        <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-r from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
          <Lock className="w-8 h-8 text-brand" />
        </div>

        {/* Tool Info */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">
            {tool?.icon} {tool?.name}
          </h2>
          <p className="text-muted-foreground">
            {tool?.description}
          </p>
        </div>

        {/* Current Plan vs Required */}
        <div className="flex items-center justify-center gap-4 py-4">
          <div className="text-center">
            <Badge variant="secondary" className="mb-2">
              Current Plan
            </Badge>
            <p className="font-medium">{currentPlan.name}</p>
            {/* Daily limit now derived server-side; UI keeps previous line removed */}
          </div>
          
          <ArrowRight className="w-5 h-5 text-muted-foreground" />
          
          <div className="text-center">
            <Badge className="mb-2 bg-gradient-to-r from-brand/80 to-brand text-black">
              Required Plan
            </Badge>
            <p className="font-medium">{requiredPlanDetails.name}</p>
            {/* Daily limit display removed to avoid duplication */}
          </div>
        </div>

        {/* Upgrade Benefits */}
        <div className="bg-gradient-to-r from-brand/10 to-brand/5 rounded-xl p-4 border border-brand/20">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-brand" />
            <span className="font-medium text-sm">Upgrade Benefits</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            {(requiredPlanDetails?.features || []).slice(0, 4).map((feature, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-brand"></div>
                <span className="text-muted-foreground">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex-1"
          >
            Go Back
          </Button>
          
          <Link href={`/pricing?upgrade=1&plan=${requiredPlan}&redirect_url=${encodeURIComponent(`/tools/${toolId}`)}`} className="flex-1">
            <Button className="w-full bg-gradient-to-r from-brand to-brand/80 text-black hover:from-brand/90 hover:to-brand/70">
              Upgrade to {requiredPlanDetails?.name || 'Starter'}
            </Button>
          </Link>
        </div>

        {/* Footer */}
        <p className="text-xs text-muted-foreground">
          All plans come with a 14-day money-back guarantee
        </p>
      </Card>
    </div>
  )
}
