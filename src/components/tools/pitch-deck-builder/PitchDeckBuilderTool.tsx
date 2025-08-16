"use client"

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAIGeneration } from '@/hooks/useAIGeneration'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { Brain, Loader2, Presentation, AlertCircle, RefreshCcw, Save, Download, Globe2, Image as ImageIcon } from 'lucide-react'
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

interface Slide { title: string; bullets: string[]; image_suggestion: string }
interface PitchDeckJSON { slides: Slide[]; note: string }
interface PitchDeckInput extends Record<string, unknown> { problem: string; market: string; solution: string; traction?: string; model?: string }

export function PitchDeckBuilderTool() {
  const [problem, setProblem] = useState('')
  const [market, setMarket] = useState('')
  const [solution, setSolution] = useState('')
  const [traction, setTraction] = useState('')
  const [model, setModel] = useState('')
  const { canUse, planName, loading: usageLoading, refresh: refreshUsage, remainingUses } = useUsageLimitsContext()
  const { generate, loading, error, result, setResult } = useAIGeneration<PitchDeckInput, PitchDeckJSON>('pitch-deck-builder')
  const { save, getById } = useToolHistory('pitch-deck-builder')
  const searchParams = useSearchParams()
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [showPublish, setShowPublish] = useState(false)
  const [saving, setSaving] = useState(false)
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null)
  const { ask: askFollowUp } = useFollowUp<PitchDeckInput>('pitch-deck-builder','problem')

  // Prefill from query param (idea -> problem placeholder)
  useEffect(() => {
    const idea = searchParams.get('idea')
    if (idea && idea.length > 3) setProblem(idea)
    const openId = searchParams.get('open')
    if (openId) {
      const item = getById(openId)
      if (item) setResult({ markdown: item.output, json: null, analysisId: openId })
    }
  }, [searchParams, getById, setResult])

  const handleGenerate = async () => {
    if (!problem.trim() || !market.trim() || !solution.trim()) return
    if (canUse === false) { setShowUpgrade(true); return }
  const tractionVal = traction.trim()
  const modelVal = model.trim()
  const payload: PitchDeckInput = { problem: problem.trim(), market: market.trim(), solution: solution.trim(), ...(tractionVal ? { traction: tractionVal } : {}), ...(modelVal ? { model: modelVal } : {}) }
    const res = await generate(payload, { quality: 'comprehensive' })
    await refreshUsage().catch(()=>{})
    if (res.ok) {
      const title = (problem.split('\n')[0] || 'Pitch Deck').slice(0,80)
      save({ title, input: JSON.stringify(payload), output: res.data.markdown })
    }
  }

  const handleExportPDF = async () => {
    if (!result?.markdown) return
    const bytes = await exportToPDF({ title: 'Pitch Deck', content: result.markdown, subject: 'Pitch Deck', includeBranding: true, includeHeader: true })
    downloadPDF(bytes, 'pitch-deck.pdf')
  }

  const handleSaveHistory = () => {
    if (!result?.markdown) return
    setSaving(true)
    try {
      const title = (problem.split('\n')[0] || 'Pitch Deck').slice(0,80)
      save({ title, input: JSON.stringify({ problem, market, solution, traction, model }), output: result.markdown })
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Presentation className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Build Your Pitch Deck</h2>
          </div>
          <Textarea value={problem} onChange={(e)=>setProblem(e.target.value)} placeholder="Problem statement..." className="min-h-[80px]" disabled={loading} />
          <Textarea value={market} onChange={(e)=>setMarket(e.target.value)} placeholder="Market description..." className="min-h-[60px]" disabled={loading} />
          <Textarea value={solution} onChange={(e)=>setSolution(e.target.value)} placeholder="Solution overview..." className="min-h-[60px]" disabled={loading} />
          <div className="grid md:grid-cols-2 gap-4">
            <Textarea value={traction} onChange={(e)=>setTraction(e.target.value)} placeholder="Traction (metrics, growth)..." className="min-h-[60px]" disabled={loading} />
            <Textarea value={model} onChange={(e)=>setModel(e.target.value)} placeholder="Business model (revenue streams)..." className="min-h-[60px]" disabled={loading} />
          </div>
          <div className="flex flex-col gap-3">
            <Button onClick={handleGenerate} disabled={loading || !problem.trim() || !market.trim() || !solution.trim() || usageLoading} className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand">
              {loading ? (<><Loader2 className="w-5 h-5 mr-3 animate-spin" />Building...</>) : (<><Brain className="w-5 h-5 mr-3" />{canUse === false ? 'Limit Reached' : 'Generate Deck'}</>)}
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
              <Button size="sm" variant="outline" onClick={handleGenerate} disabled={loading}><RefreshCcw className="w-4 h-4 mr-1" />Regenerate</Button>
              <Button size="sm" variant="outline" onClick={handleSaveHistory} disabled={saving}><Save className="w-4 h-4 mr-1" />Save</Button>
              <Button size="sm" variant="outline" onClick={handleExportPDF} disabled={!result.markdown}><Download className="w-4 h-4 mr-1" />PDF</Button>
              <Button size="sm" variant="outline" disabled={!result.analysisId} onClick={()=>setShowPublish(true)}><Globe2 className="w-4 h-4 mr-1" />Publish</Button>
              {result.markdown && <ShareButton title="Pitch Deck" text={result.markdown.slice(0,500)} />}
            </div>
          </div>
          {result.json && result.json.slides && (
            <div className="grid gap-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {result.json.slides.map((s, i) => (
                  <div key={i} className="border rounded-xl p-4 bg-card/50 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold"><ImageIcon className="w-4 h-4" />{i+1}. {s.title}</div>
                    <ul className="list-disc list-inside text-xs space-y-1">
                      {s.bullets.map((b,bi)=>(<li key={bi}>{b}</li>))}
                    </ul>
                    {s.image_suggestion && <p className="text-[11px] text-muted-foreground">Image: {s.image_suggestion}</p>}
                  </div>
                ))}
              </div>
              <div className="prose dark:prose-invert max-w-none">
                <MarkdownRenderer content={result.markdown} />
              </div>
              <FollowUpBox onAsk={async(q)=>{
                if(!result?.markdown) throw new Error('Generate a result first')
                const tVal = traction.trim(); const mVal = model.trim();
                const base: PitchDeckInput = { problem: problem.trim(), market: market.trim(), solution: solution.trim(), ...(tVal?{traction:tVal}:{}) , ...(mVal?{model:mVal}:{}) }
                const appended = await askFollowUp(q, result.markdown, base)
                setResult(r=> r? { ...r, markdown: appended.appended }: r)
                return appended.followMarkdown
              }} />
            </div>
          )}
          {!result.json && (
            <div className="prose dark:prose-invert max-w-none">
              <MarkdownRenderer content={result.markdown} />
              <div className="mt-6"><FollowUpBox onAsk={async(q)=>{
                if(!result?.markdown) throw new Error('Generate a result first')
                const tVal2 = traction.trim(); const mVal2 = model.trim();
                const base: PitchDeckInput = { problem: problem.trim(), market: market.trim(), solution: solution.trim(), ...(tVal2?{traction:tVal2}:{}) , ...(mVal2?{model:mVal2}:{}) }
                const appended = await askFollowUp(q, result.markdown, base)
                setResult(r=> r? { ...r, markdown: appended.appended }: r)
                return appended.followMarkdown
              }} /></div>
            </div>
          )}
        </Card>
      )}

      <RecentPanel
        tool="pitch-deck-builder"
        onSelect={(item) => {
          setProblem(item.input)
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
        defaultTitle={result?.json?.slides?.[0]?.title?.slice(0,70) || 'Pitch Deck'}
        onPublished={(slug,url)=>{ setPublishedUrl(url); setShowPublish(false) }}
      />
      {publishedUrl && (
        <div className="text-xs text-green-500 text-center">Published: <a href={publishedUrl} className="underline" target="_blank" rel="noreferrer">{publishedUrl}</a></div>
      )}
    </div>
  )
}
