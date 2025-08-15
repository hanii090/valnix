"use client"

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAIGeneration } from '@/hooks/useAIGeneration'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { Brain, Loader2, Scale, AlertCircle, RefreshCcw, Save, Download, Globe2 } from 'lucide-react'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { useSearchParams } from 'next/navigation'
import { RecentPanel } from '@/components/tools/RecentPanel'
import { UpgradeModal } from '@/components/tools/UpgradeModal'
import { PublishPlanDialog } from '@/components/tools/PublishPlanDialog'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { ShareButton } from '@/components/tools/ShareButton'
import { FollowUpBox } from '@/components/tools/FollowUpBox'
import { useFollowUp } from '@/hooks/useFollowUp'

interface PlanComparisonJSON { ideaA: { strengths: string[]; risks: string[] }; ideaB: { strengths: string[]; risks: string[] }; recommendation: string }
interface PlanComparisonInput extends Record<string, unknown> { ideaA: string; ideaB: string }

export function PlanComparatorTool() {
  const [ideaA, setIdeaA] = useState('')
  const [ideaB, setIdeaB] = useState('')
  const { canUse, planName, loading: usageLoading, refresh: refreshUsage, remainingUses } = useUsageLimitsContext()
  const { generate, loading, error, result, setResult } = useAIGeneration<PlanComparisonInput, PlanComparisonJSON>('plan-comparator')
  const { save, getById } = useToolHistory('plan-comparator')
  const searchParams = useSearchParams()
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [showPublish, setShowPublish] = useState(false)
  const [saving, setSaving] = useState(false)
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null)
  const { ask: askFollowUp } = useFollowUp<PlanComparisonInput>('plan-comparator','ideaA')

  useEffect(() => {
    const openId = searchParams.get('open')
    if (openId) {
      const item = getById(openId)
      if (item) setResult({ markdown: item.output, json: null, analysisId: openId })
    }
  }, [searchParams, getById, setResult])

  const handleCompare = async () => {
    if (!ideaA.trim() || !ideaB.trim()) return
    if (canUse === false) { setShowUpgrade(true); return }
    const payload: PlanComparisonInput = { ideaA: ideaA.trim(), ideaB: ideaB.trim() }
    const res = await generate(payload, { quality: 'standard' })
    await refreshUsage().catch(()=>{})
    if (res.ok) {
      const title = (ideaA.split('\n')[0] + ' vs ' + ideaB.split('\n')[0]).slice(0,80)
      save({ title, input: JSON.stringify(payload), output: res.data.markdown })
    }
  }

  const handleExportPDF = async () => {
    if (!result?.markdown) return
    const bytes = await exportToPDF({ title: 'Plan Comparison', content: result.markdown, subject: 'Plan Comparison', includeBranding: true, includeHeader: true })
    downloadPDF(bytes, 'plan-comparison.pdf')
  }

  const handleSaveHistory = () => {
    if (!result?.markdown) return
    setSaving(true)
    try {
      const title = (ideaA.split('\n')[0] + ' vs ' + ideaB.split('\n')[0]).slice(0,80)
      save({ title, input: JSON.stringify({ ideaA, ideaB }), output: result.markdown })
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Scale className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Compare Two Ideas</h2>
          </div>
          <Textarea value={ideaA} onChange={(e)=>setIdeaA(e.target.value)} placeholder="Idea A description..." className="min-h-[120px]" disabled={loading} />
          <Textarea value={ideaB} onChange={(e)=>setIdeaB(e.target.value)} placeholder="Idea B description..." className="min-h-[120px]" disabled={loading} />
          <div className="flex flex-col gap-3">
            <Button onClick={handleCompare} disabled={loading || !ideaA.trim() || !ideaB.trim() || usageLoading} className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand">
              {loading ? (<><Loader2 className="w-5 h-5 mr-3 animate-spin" />Comparing...</>) : (<><Brain className="w-5 h-5 mr-3" />{canUse === false ? 'Limit Reached' : 'Compare Ideas'}</>)}
            </Button>
            {canUse === false && (<div className="text-xs text-center text-red-500 font-medium">Daily limit reached on {planName}. <button onClick={()=>setShowUpgrade(true)} className="underline">Upgrade</button></div>)}
            {remainingUses != null && (<div className="text-[11px] text-muted-foreground text-center">Remaining today: {remainingUses}</div>)}
          </div>
        </div>
      </Card>

      {result && (
        <Card className="p-8 space-y-6 bg-gradient-to-br from-background to-muted/5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">Result {loading && <Loader2 className="w-4 h-4 animate-spin" />}</h3>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={handleCompare} disabled={loading}><RefreshCcw className="w-4 h-4 mr-1" />Regenerate</Button>
              <Button size="sm" variant="outline" onClick={handleSaveHistory} disabled={saving}><Save className="w-4 h-4 mr-1" />Save</Button>
              <Button size="sm" variant="outline" onClick={handleExportPDF} disabled={!result.markdown}><Download className="w-4 h-4 mr-1" />PDF</Button>
              <Button size="sm" variant="outline" disabled={!result.analysisId} onClick={()=>setShowPublish(true)}><Globe2 className="w-4 h-4 mr-1" />Publish</Button>
              {result.markdown && <ShareButton title="Plan Comparison" text={result.markdown.slice(0,500)} />}
            </div>
          </div>
          {result.json && (
            <div className="grid md:grid-cols-3 gap-6">
              <div className="border rounded-xl p-4 bg-card/50 space-y-4">
                <h4 className="text-sm font-semibold">Idea A Strengths</h4>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {result.json.ideaA?.strengths?.map((s,i)=>(<li key={i}>{s}</li>))}
                </ul>
                <h4 className="text-sm font-semibold mt-4">Risks</h4>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {result.json.ideaA?.risks?.map((r,i)=>(<li key={i}>{r}</li>))}
                </ul>
              </div>
              <div className="border rounded-xl p-4 bg-card/50 space-y-4">
                <h4 className="text-sm font-semibold">Idea B Strengths</h4>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {result.json.ideaB?.strengths?.map((s,i)=>(<li key={i}>{s}</li>))}
                </ul>
                <h4 className="text-sm font-semibold mt-4">Risks</h4>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {result.json.ideaB?.risks?.map((r,i)=>(<li key={i}>{r}</li>))}
                </ul>
              </div>
              <div className="border rounded-xl p-4 bg-card/50 space-y-3">
                <h4 className="text-sm font-semibold">Recommendation</h4>
                <p className="text-xs whitespace-pre-wrap">{result.json.recommendation}</p>
              </div>
              <div className="md:col-span-3 border rounded-xl p-4 bg-card/50 space-y-2 max-h-[40vh] overflow-y-auto scrollbar-thin">
                <h4 className="text-sm font-semibold">Structured JSON</h4>
                <pre className="text-[11px] leading-relaxed whitespace-pre-wrap break-all">{JSON.stringify(result.json, null, 2)}</pre>
              </div>
              <div className="md:col-span-3 prose dark:prose-invert max-w-none">
                <MarkdownRenderer content={result.markdown} />
                <div className="mt-6"><FollowUpBox onAsk={async(q)=>{
                  if(!result?.markdown) throw new Error('Generate a result first')
                  const base: PlanComparisonInput = { ideaA: ideaA.trim(), ideaB: ideaB.trim() }
                  const appended = await askFollowUp(q, result.markdown, base)
                  setResult(r=> r? { ...r, markdown: appended.appended }: r)
                  return appended.followMarkdown
                }} /></div>
              </div>
            </div>
          )}
          {!result.json && (
            <div className="prose dark:prose-invert max-w-none">
              <MarkdownRenderer content={result.markdown} />
              <div className="mt-6"><FollowUpBox onAsk={async(q)=>{
                if(!result?.markdown) throw new Error('Generate a result first')
                const base: PlanComparisonInput = { ideaA: ideaA.trim(), ideaB: ideaB.trim() }
                const appended = await askFollowUp(q, result.markdown, base)
                setResult(r=> r? { ...r, markdown: appended.appended }: r)
                return appended.followMarkdown
              }} /></div>
            </div>
          )}
        </Card>
      )}

      <RecentPanel
        tool="plan-comparator"
        onSelect={(item) => {
          setIdeaA(item.input)
          setResult({ markdown: item.output, json: null, analysisId: 'history' })
        }}
      />

      {error && (
        <Card className="p-4 border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800">
          <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        </Card>
      )}
      <UpgradeModal open={showUpgrade} onOpenChange={setShowUpgrade} plan={planName} />
      <PublishPlanDialog
        open={showPublish}
        onOpenChange={setShowPublish}
        analysisId={result?.analysisId || null}
        defaultTitle={result?.json?.recommendation?.slice(0,70) || 'Plan Comparison'}
        onPublished={(slug,url)=>{ setPublishedUrl(url); setShowPublish(false) }}
      />
      {publishedUrl && (
        <div className="text-xs text-green-500 text-center">Published: <a href={publishedUrl} className="underline" target="_blank" rel="noreferrer">{publishedUrl}</a></div>
      )}
    </div>
  )
}

export default PlanComparatorTool
