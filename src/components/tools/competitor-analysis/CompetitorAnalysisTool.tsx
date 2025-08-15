'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { useAIGeneration } from '@/hooks/useAIGeneration'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
import { Search, Loader2, Brain, AlertCircle, RefreshCcw, Save, Download, Globe2 } from 'lucide-react'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { useSearchParams } from 'next/navigation'
import { RecentPanel } from '@/components/tools/RecentPanel'
import { UpgradeModal } from '@/components/tools/UpgradeModal'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { ShareButton } from '@/components/tools/ShareButton'
import { PublishPlanDialog } from '@/components/tools/PublishPlanDialog'
import { FollowUpBox } from '@/components/tools/FollowUpBox'
import { useFollowUp } from '@/hooks/useFollowUp'

export function CompetitorAnalysisTool() {
  const [input, setInput] = useState('')
  const [region, setRegion] = useState('')
  const [error, setError] = useState<string | null>(null)
  const { canUse, planName, loading: usageLoading, refresh: refreshUsage, remainingUses } = useUsageLimitsContext()
  interface CompetitorEntry { name: string; url: string; blurb: string }
  interface CompetitorAnalysisJSON { competitors: CompetitorEntry[]; swot: Record<string, unknown>; pricing_models: string[]; summary: string }
  interface CompetitorAnalysisInput extends Record<string, unknown> { description: string; region?: string }
  const { generate, loading, error: genError, result, setResult } = useAIGeneration<CompetitorAnalysisInput, CompetitorAnalysisJSON>('competitor-analysis')
  const { save } = useToolHistory('competitor-analysis')
  const searchParams = useSearchParams()
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showPublish, setShowPublish] = useState(false)
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null)
  const { ask: askFollowUp } = useFollowUp<CompetitorAnalysisInput>('competitor-analysis', 'description')

  // Pre-fill from query param
  useEffect(() => {
    const idea = searchParams.get('idea')
    if (idea && idea.length > 3) setInput(idea)
  }, [searchParams])

  const handleGenerate = async () => {
    if (!input.trim()) return
    if (canUse === false) { setShowUpgrade(true); return }
    setError(null)
  const payload: CompetitorAnalysisInput = region.trim() ? { description: input, region: region.trim() } : { description: input }
    const res = await generate(payload, { quality: 'comprehensive' })
    await refreshUsage().catch(()=>{})
    if (res.ok) {
      const title = (input.split('\n')[0] || 'Competitor Analysis').slice(0,80)
      save({ title, input: JSON.stringify(payload), output: res.data.markdown })
    }
  }

  const handleExportPDF = async () => {
    if (!result?.markdown) return
    const bytes = await exportToPDF({
      title: 'Competitor Analysis',
      content: result.markdown,
      subject: 'Competitor Analysis Report',
      includeBranding: true,
      includeHeader: true
    })
    downloadPDF(bytes, 'competitor-analysis.pdf')
  }

  const handleSaveJSON = () => {
    if (!result?.json) return
    const blob = new Blob([JSON.stringify(result.json, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'competitor-analysis.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleSaveHistory = () => {
    if (!result?.markdown) return
    setSaving(true)
    try {
      const title = (input.split('\n')[0] || 'Competitor Analysis').slice(0,80)
      save({ title, input: JSON.stringify({ description: input, region }), output: result.markdown })
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300 will-change-transform">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <Search className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Analyze Your Competitors</h2>
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your business, product, or service to analyze your competitors..."
            className="min-h-[140px]"
            disabled={loading}
          />
          <Textarea
            value={region}
            onChange={(e)=>setRegion(e.target.value)}
            placeholder="Optional: market / region focus (e.g., US SaaS, EU fintech)"
            className="min-h-[60px]"
            disabled={loading}
          />
          <div className="flex flex-col gap-3">
            <Button
              onClick={handleGenerate}
              disabled={loading || !input.trim() || usageLoading}
              className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
            >
              {loading ? (<><Loader2 className="w-5 h-5 mr-3 animate-spin" />Analyzing...</>) : (<><Brain className="w-5 h-5 mr-3" />{canUse === false ? 'Limit Reached' : 'Analyze Competitors'}</>)}
            </Button>
            {canUse === false && (
              <div className="text-xs text-center text-red-500 font-medium">
                Daily limit reached on {planName}. <button onClick={()=>setShowUpgrade(true)} className="underline">Upgrade</button>
              </div>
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
              {result.markdown && <ShareButton title="Competitor Analysis" text={result.markdown.slice(0,500)} />}
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div className="prose dark:prose-invert max-w-none">
                <MarkdownRenderer content={result.markdown} />
              </div>
              <FollowUpBox onAsk={async (q)=>{
                if(!result?.markdown) throw new Error('Generate a result first')
                const appended = await askFollowUp(q, result.markdown, (region.trim()? { description: input, region: region.trim() }: { description: input }))
                setResult(r=> r? { ...r, markdown: appended.appended }: r)
                return appended.followMarkdown
              }} />
            </div>
            <div className="border rounded-xl p-4 bg-card/50 space-y-3 max-h-[70vh] overflow-y-auto scrollbar-thin">
              <h4 className="text-sm font-semibold">Structured JSON</h4>
              <pre className="text-[11px] leading-relaxed whitespace-pre-wrap break-all">{JSON.stringify(result.json, null, 2)}</pre>
            </div>
          </div>
        </Card>
      )}

      <RecentPanel
        tool="competitor-analysis"
        onSelect={(item) => {
          setInput(item.input)
          setResult({ markdown: item.output, json: null, analysisId: 'history' })
          setError(null)
        }}
      />

  {(error || genError) && (
        <Card className="p-4 border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800">
          <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
            <AlertCircle className="w-4 h-4" />
    <span className="text-sm">{error || genError}</span>
          </div>
        </Card>
      )}
  <UpgradeModal open={showUpgrade} onOpenChange={setShowUpgrade} plan={planName} />
      <PublishPlanDialog
        open={showPublish}
        onOpenChange={setShowPublish}
        analysisId={result?.analysisId || null}
        defaultTitle={result?.json?.summary?.slice(0,70) || 'Competitor Analysis'}
        onPublished={(slug,url)=>{ setPublishedUrl(url); setShowPublish(false) }}
      />
      {publishedUrl && (
        <div className="text-xs text-green-500 text-center">Published: <a href={publishedUrl} className="underline" target="_blank" rel="noreferrer">{publishedUrl}</a></div>
      )}
    </div>
  )
}
