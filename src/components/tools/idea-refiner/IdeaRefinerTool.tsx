"use client"

import { useEffect, useState } from 'react'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Brain, Loader2, Lightbulb, AlertCircle, RefreshCcw, Download, Globe2, CheckCircle } from 'lucide-react'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { ShareButton } from '@/components/tools/ShareButton'
import { PublishPlanDialog } from '@/components/tools/PublishPlanDialog'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { useSearchParams } from 'next/navigation'
import { RecentPanel } from '@/components/tools/RecentPanel'
import { UpgradeModal } from '@/components/tools/UpgradeModal'
import { useAIGeneration } from '@/hooks/useAIGeneration'
import { FollowUpBox } from '@/components/tools/FollowUpBox'

interface IdeaRefinerJSON { problem: string; solution: string; personas: string[]; monetization: string; gtm: string; names: string[] }
interface IdeaRefinerInput extends Record<string, unknown> { idea: string }

export function IdeaRefinerTool() {
  const [idea, setIdea] = useState('')
  const { canUse, planName, loading: usageLoading, refresh: refreshUsage, remainingUses } = useUsageLimitsContext()
  const { generate, loading, error, result, setResult } = useAIGeneration<IdeaRefinerInput, IdeaRefinerJSON>('idea-refiner')
  const { save, getById } = useToolHistory('idea-refiner')
  const searchParams = useSearchParams()
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [showPublish, setShowPublish] = useState(false)
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null)

  useEffect(() => {
    const openId = searchParams.get('open')
    if (openId) {
      const item = getById(openId)
      if (item) setResult({ markdown: item.output, json: null, analysisId: openId })
    }
  }, [searchParams, getById, setResult])

  const handleRefine = async () => {
    if (!idea.trim()) return
    if (canUse === false) { setShowUpgrade(true); return }
    const payload: IdeaRefinerInput = { idea: idea.trim() }
    const res = await generate(payload, { quality: 'standard' })
    await refreshUsage().catch(()=>{})
    if (res.ok) {
      const title = (idea.split('\n')[0] || 'Idea Refinement').slice(0,80)
      save({ title, input: JSON.stringify(payload), output: res.data.markdown })
    }
  }

  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    if (!result?.markdown) return
    navigator.clipboard.writeText(result.markdown)
    setCopied(true)
    setTimeout(()=>setCopied(false), 2000)
  }

  const handleExportPDF = async () => {
    if (!result?.markdown) return
    const bytes = await exportToPDF({ title: 'Idea Refinement', content: result.markdown, subject: 'Idea Refinement', includeBranding: true, includeHeader: true })
    downloadPDF(bytes, 'idea-refinement.pdf')
  }

  const askFollowUp = async (question: string) => {
    if (!result?.markdown) throw new Error('Generate a result first')
    const follow = await generate({ idea: `${result.markdown}\n\nFollow-up: ${question}` }, { quality: 'standard' })
    if (follow.ok) {
      // append with divider
      const appended = result.markdown + '\n\n---\n\n' + follow.data.markdown
      setResult(r => r ? { ...r, markdown: appended } : r)
      return appended
    }
    throw new Error(follow.error || 'Follow-up failed')
  }

  return (
    <div className="space-y-6">
      <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <Lightbulb className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Describe Your Idea</h2>
          </div>
          <Textarea value={idea} onChange={(e)=>setIdea(e.target.value)} placeholder="Describe your idea, target user, and problem you solve..." className="min-h-[10rem]" disabled={loading} />
          <Button
            onClick={handleRefine}
            disabled={loading || !idea.trim() || usageLoading}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
          >
            {loading ? (<><Loader2 className="w-5 h-5 mr-3 animate-spin" />Refining...</>) : (<><Brain className="w-5 h-5 mr-3" />{canUse === false ? 'Limit Reached' : 'Refine Idea'}</>)}
          </Button>
          {canUse === false && (<div className="text-xs text-center text-red-500 font-medium">Daily limit reached on {planName}. <button onClick={()=>setShowUpgrade(true)} className="underline">Upgrade</button></div>)}
          {remainingUses != null && (<div className="text-[11px] text-muted-foreground text-center">Remaining today: {remainingUses}</div>)}
        </div>
      </Card>
      {result && (
        <Card className="p-8 space-y-6 bg-gradient-to-br from-background to-muted/5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">Result {loading && <Loader2 className="w-4 h-4 animate-spin" />}</h3>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={handleRefine} disabled={loading}><RefreshCcw className="w-4 h-4 mr-1" />Regenerate</Button>
              <Button size="sm" variant="outline" onClick={handleCopy} disabled={!result.markdown}>{copied ? <CheckCircle className="w-4 h-4 mr-1" /> : null}{copied ? 'Copied' : 'Copy'}</Button>
              <Button size="sm" variant="outline" onClick={handleExportPDF} disabled={!result.markdown}><Download className="w-4 h-4 mr-1" />PDF</Button>
              <Button size="sm" variant="outline" disabled={!result.analysisId} onClick={()=>setShowPublish(true)}><Globe2 className="w-4 h-4 mr-1" />Publish</Button>
              {result.markdown && <ShareButton title="Idea Refinement" text={result.markdown.slice(0,500)} />}
            </div>
          </div>
          {result.json && (
            <div className="grid md:grid-cols-3 gap-6">
              <div className="border rounded-xl p-4 bg-card/50 space-y-3">
                <h4 className="text-sm font-semibold">Problem</h4>
                <p className="text-xs whitespace-pre-wrap">{result.json.problem}</p>
                <h4 className="text-sm font-semibold mt-2">Solution</h4>
                <p className="text-xs whitespace-pre-wrap">{result.json.solution}</p>
                <h4 className="text-sm font-semibold mt-2">Monetization</h4>
                <p className="text-xs whitespace-pre-wrap">{result.json.monetization}</p>
              </div>
              <div className="border rounded-xl p-4 bg-card/50 space-y-3">
                <h4 className="text-sm font-semibold">Personas</h4>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {result.json.personas?.map((p,i)=>(<li key={i}>{p}</li>))}
                </ul>
                <h4 className="text-sm font-semibold mt-2">GTM</h4>
                <p className="text-xs whitespace-pre-wrap">{result.json.gtm}</p>
              </div>
              <div className="border rounded-xl p-4 bg-card/50 space-y-3">
                <h4 className="text-sm font-semibold">Name Ideas</h4>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {result.json.names?.map((n,i)=>(<li key={i}>{n}</li>))}
                </ul>
              </div>
              <div className="md:col-span-3 border rounded-xl p-4 bg-card/50 space-y-2 max-h-[40vh] overflow-y-auto scrollbar-thin">
                <h4 className="text-sm font-semibold">Structured JSON</h4>
                <pre className="text-[11px] leading-relaxed whitespace-pre-wrap break-all">{JSON.stringify(result.json, null, 2)}</pre>
              </div>
              <div className="md:col-span-3">
                <FollowUpBox onAsk={askFollowUp} />
              </div>
            </div>
          )}
          {!result.json && (
            <div className="prose dark:prose-invert max-w-none">
              <MarkdownRenderer content={result.markdown} />
              <div className="mt-6"><FollowUpBox onAsk={askFollowUp} /></div>
            </div>
          )}
        </Card>
      )}

      <RecentPanel
        tool="idea-refiner"
        onSelect={(item) => setResult({ markdown: item.output, json: null, analysisId: 'history' })}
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
        defaultTitle={result?.json?.problem?.slice(0,70) || 'Idea Refinement'}
        onPublished={(slug,url)=>{ setPublishedUrl(url); setShowPublish(false) }}
      />
      {publishedUrl && (
        <div className="text-xs text-green-500 text-center">Published: <a href={publishedUrl} className="underline" target="_blank" rel="noreferrer">{publishedUrl}</a></div>
      )}
    </div>
  )
}

export default IdeaRefinerTool
