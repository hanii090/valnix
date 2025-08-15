"use client"

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { useAIGeneration } from '@/hooks/useAIGeneration'
import { Brain, Loader2, AlertCircle, Download, RefreshCcw, Save, Globe2, Target, BarChart2 } from 'lucide-react'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { ShareButton } from '@/components/tools/ShareButton'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { RecentPanel } from '@/components/tools/RecentPanel'
import { UpgradeModal } from '@/components/tools/UpgradeModal'
import { PublishPlanDialog } from '@/components/tools/PublishPlanDialog'
import { FollowUpBox } from '@/components/tools/FollowUpBox'
import { useFollowUp } from '@/hooks/useFollowUp'
import { useSearchParams } from 'next/navigation'

// JSON contract per spec: { score:number, opportunity:string, risks:string[], questions:string[] }
interface MarketValidationJSON { score: number; opportunity: string; risks: string[]; questions: string[] }
interface MarketValidationInput extends Record<string, unknown> { concept: string; target: string }

export function MarketValidationTool() {
  const [concept, setConcept] = useState('')
  const [target, setTarget] = useState('')
  const { canUse, planName, loading: usageLoading, refresh: refreshUsage, remainingUses } = useUsageLimitsContext()
  const { generate, loading, error, result, setResult } = useAIGeneration<MarketValidationInput, MarketValidationJSON>('market-validation')
  const { save, getById } = useToolHistory('market-validation')
  const searchParams = useSearchParams()
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showPublish, setShowPublish] = useState(false)
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null)
  const { ask: askFollowUp } = useFollowUp<MarketValidationInput>('market-validation','concept')

  // Allow deep-link open of history item
  useEffect(() => {
    const openId = searchParams.get('open')
    if (!openId) return
    const item = getById(openId)
    if (item) {
      // We stored raw combined input earlier; set concept field for convenience
      setConcept(item.input.slice(0, 200))
      setResult({ markdown: item.output, json: null, analysisId: openId })
    }
  }, [searchParams, getById, setResult])

  const handleGenerate = async () => {
    if (!concept.trim() || !target.trim()) return
    if (canUse === false) { setShowUpgrade(true); return }
    const payload: MarketValidationInput = { concept: concept.trim(), target: target.trim() }
    const res = await generate(payload, { quality: 'comprehensive' })
    await refreshUsage().catch(()=>{})
    if (res.ok) {
      const title = (concept.split('\n')[0] || 'Market Validation').slice(0,80)
      save({ title, input: JSON.stringify(payload), output: res.data.markdown })
    }
  }

  const handleExportPDF = async () => {
    if (!result?.markdown) return
    const bytes = await exportToPDF({
      title: 'Market Validation',
      content: result.markdown,
      subject: 'Market Validation Report',
      includeBranding: true,
      includeHeader: true
    })
    downloadPDF(bytes, 'market-validation.pdf')
  }

  const handleSaveJSON = () => {
    if (!result?.json) return
    const blob = new Blob([JSON.stringify(result.json, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'market-validation.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleSaveHistory = () => {
    if (!result?.markdown) return
    setSaving(true)
    try {
      const title = (concept.split('\n')[0] || 'Market Validation').slice(0,80)
      save({ title, input: JSON.stringify({ concept, target }), output: result.markdown })
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <BarChart2 className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Validate Your Market Opportunity</h2>
          </div>
          <Textarea
            value={concept}
            onChange={(e)=>setConcept(e.target.value)}
            placeholder="Describe your concept / product..."
            className="min-h-[120px]"
            disabled={loading}
          />
          <Textarea
            value={target}
            onChange={(e)=>setTarget(e.target.value)}
            placeholder="Describe your target market / audience..."
            className="min-h-[80px]"
            disabled={loading}
          />
          <div className="flex flex-col gap-3">
            <Button
              onClick={handleGenerate}
              disabled={loading || !concept.trim() || !target.trim() || usageLoading}
              className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand"
            >
              {loading ? (<><Loader2 className="w-5 h-5 mr-3 animate-spin" />Analyzing...</>) : (<><Brain className="w-5 h-5 mr-3" />{canUse === false ? 'Limit Reached' : 'Validate Market'}</>)}
            </Button>
            {canUse === false && (
              <div className="text-xs text-center text-red-500 font-medium">Daily limit reached on {planName}. <button onClick={()=>setShowUpgrade(true)} className="underline">Upgrade</button></div>
            )}
            {remainingUses != null && (
              <div className="text-[11px] text-muted-foreground text-center">Remaining today: {remainingUses}</div>
            )}
          </div>
        </div>
      </Card>

      {result && (
        <Card className="p-8 space-y-6 bg-gradient-to-br from-background to-muted/5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">Result {loading && <Loader2 className="w-4 h-4 animate-spin" />}</h3>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={handleGenerate} disabled={loading}><RefreshCcw className="w-4 h-4 mr-1" />Regenerate</Button>
              <Button size="sm" variant="outline" onClick={handleSaveHistory} disabled={saving}><Save className="w-4 h-4 mr-1" />Save</Button>
              <Button size="sm" variant="outline" onClick={handleExportPDF} disabled={!result.markdown}><Download className="w-4 h-4 mr-1" />PDF</Button>
              <Button size="sm" variant="outline" onClick={handleSaveJSON} disabled={!result.json}><Download className="w-4 h-4 mr-1" />JSON</Button>
              <Button size="sm" variant="outline" disabled={!result.analysisId} onClick={()=>setShowPublish(true)}><Globe2 className="w-4 h-4 mr-1" />Publish</Button>
              {result.markdown && <ShareButton title="Market Validation" text={result.markdown.slice(0,500)} />}
            </div>
          </div>
          {result.json && (
            <div className="grid md:grid-cols-4 gap-6">
              <div className="md:col-span-1 space-y-4">
                <div className="border rounded-xl p-4 bg-card/50 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium"><Target className="w-4 h-4" />Score</div>
                  <div className="text-4xl font-semibold text-brand">{result.json.score ?? '—'}</div>
                  <div className="h-2 w-full rounded bg-muted overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-brand to-brand-light" style={{ width: `${Math.min(100, Math.max(0, result.json.score || 0))}%` }} />
                  </div>
                </div>
                <div className="border rounded-xl p-4 bg-card/50">
                  <h4 className="text-xs font-semibold mb-1 tracking-wide text-muted-foreground">Risks</h4>
                  <ul className="space-y-1 text-xs list-disc list-inside">
                    {result.json.risks?.map((r,i)=>(<li key={i}>{r}</li>)) || <li>—</li>}
                  </ul>
                </div>
                <div className="border rounded-xl p-4 bg-card/50">
                  <h4 className="text-xs font-semibold mb-1 tracking-wide text-muted-foreground">Discovery Questions</h4>
                  <ul className="space-y-1 text-xs list-disc list-inside max-h-40 overflow-auto pr-1">
                    {result.json.questions?.map((q,i)=>(<li key={i}>{q}</li>)) || <li>—</li>}
                  </ul>
                </div>
              </div>
              <div className="md:col-span-3 space-y-4">
                <div className="prose dark:prose-invert max-w-none">
                  <MarkdownRenderer content={result.markdown} />
                </div>
                <div className="border rounded-xl p-4 bg-card/50 space-y-2 max-h-[40vh] overflow-y-auto scrollbar-thin">
                  <h4 className="text-sm font-semibold">Structured JSON</h4>
                  <pre className="text-[11px] leading-relaxed whitespace-pre-wrap break-all">{JSON.stringify(result.json, null, 2)}</pre>
                </div>
                <FollowUpBox onAsk={async (q)=>{
                  if(!result?.markdown) throw new Error('Generate a result first')
                  const appended = await askFollowUp(q, result.markdown, { concept: concept.trim(), target: target.trim() })
                  setResult(r=> r? { ...r, markdown: appended.appended }: r)
                  return appended.followMarkdown
                }} />
              </div>
            </div>
          )}
          {!result.json && (
            <div className="prose dark:prose-invert max-w-none">
              <MarkdownRenderer content={result.markdown} />
            </div>
          )}
        </Card>
      )}

      <RecentPanel
        tool="market-validation"
        onSelect={(item) => {
          setConcept(item.input)
          setResult({ markdown: item.output, json: null, analysisId: 'history' })
        }}
      />

      {(error) && (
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
        defaultTitle={result?.json?.opportunity?.slice(0,70) || 'Market Validation'}
        onPublished={(slug,url)=>{ setPublishedUrl(url); setShowPublish(false) }}
      />
      {publishedUrl && (
        <div className="text-xs text-green-500 text-center">Published: <a href={publishedUrl} className="underline" target="_blank" rel="noreferrer">{publishedUrl}</a></div>
      )}
    </div>
  )
}
