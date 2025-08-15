"use client"

import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Lock } from 'lucide-react'
import { PLAN_LIMITS } from '@/lib/constants'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { BarChart3, FileText, Presentation, Lightbulb, Search, Scale } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAnalyticsQueue } from '@/hooks/useAnalyticsQueue'

const TOOLS_META = [
  { href: '/tools/competitor-analysis', id: 'competitor-analysis', title: 'Competitor Analysis', desc: 'AI-powered competitive intelligence.', icon: BarChart3 },
  { href: '/tools/market-validation', id: 'market-validation', title: 'Market Validation', desc: 'Validate problem, segments, and gaps.', icon: Search },
  { href: '/tools/idea-refiner', id: 'idea-refiner', title: 'Idea Refiner', desc: 'Polish and expand your startup idea.', icon: Lightbulb },
  { href: '/tools/pitch-generator', id: 'pitch-generator', title: 'Pitch Generator', desc: 'Auto-generate a clear investor pitch.', icon: Presentation },
  { href: '/tools/pitch-deck-builder', id: 'pitch-deck-builder', title: 'Pitch Deck Builder', desc: 'Draft slides for your startup deck.', icon: Presentation },
  { href: '/tools/plan-comparator', id: 'plan-comparator', title: 'Plan Comparator', desc: 'Compare multiple plans or strategies.', icon: Scale },
  { href: '/tools/business-plan', id: 'business-plan', title: 'Business Plan', desc: 'Generate a full business plan in minutes.', icon: FileText },
] as const

type PlanKey = keyof typeof PLAN_LIMITS
const PLAN_KEYS: PlanKey[] = ['free','pro','plus']
const TOOL_MIN_PLAN: Record<string, PlanKey> = {
  'competitor-analysis': 'free',
  'idea-refiner': 'free',
  'market-validation': 'pro',
  'pitch-generator': 'pro',
  'pitch-deck-builder': 'plus',
  'plan-comparator': 'plus',
  'business-plan': 'pro',
}
const ORDER: PlanKey[] = PLAN_KEYS

export default function ToolsGridClient() {
  const [upgradeTool, setUpgradeTool] = useState<{ id: string; minPlan: keyof typeof PLAN_LIMITS } | null>(null)
  const { track } = useAnalyticsQueue({ flushInterval: 3000, maxBatch: 8 })
  // Provide tracker to children via closure
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLS_META.map(tool => <ToolCard key={tool.id} tool={tool} onRequestUpgrade={setUpgradeTool} track={track} />)}
      </div>
      <UpgradeDialog state={upgradeTool} onClose={() => setUpgradeTool(null)} />
    </>
  )
}

function ToolCard({ tool, onRequestUpgrade, track }: { tool: (typeof TOOLS_META)[number]; onRequestUpgrade: (v: { id: string; minPlan: keyof typeof PLAN_LIMITS } | null) => void; track: ReturnType<typeof useAnalyticsQueue>['track'] }) {
  const { planName } = useUsageLimitsContext()
  const current = (planName?.toLowerCase() || 'free') as keyof typeof PLAN_LIMITS
  const minPlan = TOOL_MIN_PLAN[tool.id] || 'free'
  const locked = ORDER.indexOf(current) < ORDER.indexOf(minPlan)
  // A/B test badge text: stored in localStorage key 'valnix_badge_variant'
  const [variant, setVariant] = useState<'unlock' | 'plan'>('plan')
  useEffect(() => {
    try {
      const existing = window.localStorage.getItem('valnix_badge_variant') as 'unlock' | 'plan' | null
      if (existing) setVariant(existing)
      else {
        const chosen = Math.random() < 0.5 ? 'unlock' : 'plan'
        window.localStorage.setItem('valnix_badge_variant', chosen)
        setVariant(chosen)
      }
    } catch {/* ignore */}
  }, [])
  const badge = locked ? (variant === 'unlock' ? 'Unlock' : (minPlan === 'pro' ? 'Pro' : minPlan === 'plus' ? 'Plus' : 'Pro')) : null
  return (
    <div className="group relative">
      {locked ? (
        <button
          type="button"
          onClick={() => {
            onRequestUpgrade({ id: tool.id, minPlan })
            track({ event_type: 'locked_tool_click', tool_id: tool.id, metadata: { required_plan: minPlan, badge_variant: variant } })
          }}
          className="block w-full text-left"
        >
          <Card className={`p-5 h-full transition-colors opacity-60 hover:opacity-80 cursor-pointer`}>
            <ToolCardInner tool={tool} locked badge={badge} minPlan={minPlan} />
          </Card>
        </button>
      ) : (
        <Link href={tool.href} className={'block'} prefetch>
          <Card className={`p-5 h-full transition-colors hover:border-brand/50`}>
            <ToolCardInner tool={tool} badge={badge} />
          </Card>
        </Link>
      )}
    </div>
  )
}

function ToolCardInner({ tool, locked, badge, minPlan }: { tool: (typeof TOOLS_META)[number]; locked?: boolean; badge?: string | null; minPlan?: keyof typeof PLAN_LIMITS }) {
  const Icon = tool.icon
  return (
    <>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${locked ? 'bg-muted text-muted-foreground' : 'bg-brand/10 text-brand'}`}>
          {locked ? <Lock className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
        </div>
        <div className="min-w-0">
          <h3 className="font-medium truncate group-hover:text-foreground flex items-center gap-2">
            {tool.title}
            {badge && (
              <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-brand/20 text-brand border border-brand/30">{badge}</span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground truncate">{tool.desc}</p>
        </div>
      </div>
      {locked && (
        <div className="mt-4 text-xs text-muted-foreground">
          Requires {minPlan && PLAN_LIMITS[minPlan].name} plan – click to upgrade.
        </div>
      )}
    </>
  )
}

function UpgradeDialog({ state, onClose }: { state: { id: string; minPlan: PlanKey } | null; onClose: () => void }) {
  const open = Boolean(state)
  const minPlan = state?.minPlan
  const plans: readonly PlanKey[] = PLAN_KEYS
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Unlock {state?.id.replace(/-/g,' ')}</DialogTitle>
          <DialogDescription>
            This tool requires the {minPlan && PLAN_LIMITS[minPlan].name} plan. Upgrade now to access advanced capabilities and higher daily limits.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr>
                <th className="text-left p-2 border-b border-border/60">Feature</th>
                {plans.map(p => (
                  <th key={p} className={`p-2 border-b border-border/60 capitalize ${p===minPlan?'text-brand':''}`}>{PLAN_LIMITS[p].name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
        {collectFeatures().map(feat => (
                <tr key={feat} className="odd:bg-muted/30">
                  <td className="p-2 align-top w-1/2">{feat}</td>
                  {plans.map(p => (
                    <td key={p} className="p-2 text-center">
          {includesFeature(p, feat) ? '✔️' : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Maybe Later</Button>
          {minPlan && (
            <Button asChild>
              <Link href={`/pricing?upgrade=1&plan=${minPlan}&redirect_url=/tools/${state?.id}`}>Upgrade to {PLAN_LIMITS[minPlan].name}</Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function collectFeatures(): string[] {
  const set = new Set<string>()
  PLAN_KEYS.forEach(p => {
    PLAN_LIMITS[p].features.forEach((f: string) => set.add(f))
  })
  return Array.from(set)
}

function includesFeature(plan: PlanKey, feat: string): boolean {
  return (PLAN_LIMITS[plan].features as readonly string[]).some(f => f === feat)
}
