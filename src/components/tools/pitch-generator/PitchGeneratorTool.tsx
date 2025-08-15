'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAIGeneration } from '@/hooks/useAIGeneration'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { Brain, Loader2, Megaphone, AlertCircle, RefreshCcw, Download, Save, Globe2 } from 'lucide-react'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { FollowUpBox } from '@/components/tools/FollowUpBox'
import { useFollowUp } from '@/hooks/useFollowUp'
import { useScrollAnimation } from '@/lib/gsap/animations'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { useSearchParams } from 'next/navigation'
import { RecentPanel } from '@/components/tools/RecentPanel'

export function PitchGeneratorTool() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<{ markdown: string; json: { elevator: string; one_liner: string; tweet: string } | null; analysisId: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { canUse, loading: usageLoading, planName, refresh: refreshUsage } = useUsageLimitsContext()
  const { generate, loading, error: genError } = useAIGeneration<{ idea: string }, { elevator: string; one_liner: string; tweet: string }>('pitch-generator')
  const { save } = useToolHistory('pitch-generator')
  const searchParams = useSearchParams()
  const { ask: askFollowUp } = useFollowUp<{ idea: string }>('pitch-generator','idea')

  // Auto-scroll effect
  const resultAnimRef = useScrollAnimation('slideUp')

  // Auto-start if URL params
  useEffect(() => {
    const idea = searchParams.get('idea')
    if (idea && idea.length > 3) setInput(idea)
  }, [searchParams])

  const handleGenerate = async () => {
    if (!input.trim()) return
    if (canUse === false) { setError('Daily limit reached. Upgrade to continue.'); return }
    setError(null)
    const res = await generate({ idea: input }, { quality: 'standard' })
    await refreshUsage().catch(()=>{})
    if (res.ok) {
      setResult(res.data)
      const title = (input.split('\n')[0] || 'Pitch').slice(0,80)
      save({ title, input, output: res.data.markdown })
    }
  }

  const regenerate = async () => { handleGenerate() }

  return (
    <div className="space-y-6">
      <>
          {/* Input Section */}
          <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300 will-change-transform">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Megaphone className="w-6 h-6 text-brand" />
                <h2 className="text-xl font-semibold">Describe Your Pitch</h2>
              </div>
              
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your product, service, or business idea that you want to pitch..."
                className="min-h-[160px]"
                disabled={loading}
              />

              <Button
                onClick={handleGenerate}
                disabled={loading || !input.trim() || usageLoading}
                className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                    Creating Pitch...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5 mr-3" />
                    {canUse === false ? 'Limit Reached' : 'Generate Pitch'}
                  </>
                )}
              </Button>
              {canUse === false && (
                <div className="text-xs text-center text-red-500 font-medium">
                  Daily limit reached on {planName}. <a href="/pricing" className="underline">Upgrade</a>
                </div>
              )}
            </div>
          </Card>
          <RecentPanel
            tool="pitch-generator"
            onSelect={(item) => {
              setInput(item.input)
              setError(null)
              setResult({ markdown: item.output, json: null, analysisId: 'history' })
            }}
          />
        </>

      {result && (
        <Card ref={resultAnimRef} className="p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-semibold text-lg flex items-center gap-2">Pitch {loading && <Loader2 className="w-4 h-4 animate-spin" />}</h3>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={regenerate} disabled={loading}><RefreshCcw className="w-4 h-4 mr-1" />Regenerate</Button>
              <Button size="sm" variant="outline" onClick={()=>{ const title = (input.split('\n')[0]||'Pitch').slice(0,80); save({ title, input, output: result.markdown })}}><Save className="w-4 h-4 mr-1" />Save</Button>
              <Button size="sm" variant="outline" disabled={!result.analysisId}><Globe2 className="w-4 h-4 mr-1" />Publish</Button>
              <Button size="sm" variant="outline" onClick={async ()=>{
                if(!result.markdown) return
                const bytes = await exportToPDF({ title:'Pitch', content: result.markdown, subject:'Pitch', includeBranding:true, includeHeader:true })
                downloadPDF(bytes,'pitch.pdf')
              }} disabled={!result.markdown}><Download className="w-4 h-4 mr-1" />PDF</Button>
              <Button size="sm" variant="outline" onClick={()=>{ navigator.clipboard.writeText(result.markdown) }}><Download className="w-4 h-4 mr-1" />Copy</Button>
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap text-sm leading-relaxed">
            {result.markdown}
          </div>
          <FollowUpBox onAsk={async(q)=>{
            if(!result?.markdown) throw new Error('Generate a result first')
            const appended = await askFollowUp(q, result.markdown, { idea: input })
            setResult(r=> r? { ...r, markdown: appended.appended }: r)
            return appended.followMarkdown
          }} />
          {result.json && (
            <pre className="bg-muted rounded-md p-4 text-[11px] overflow-x-auto">{JSON.stringify(result.json,null,2)}</pre>
          )}
        </Card>
      )}

      {(error || genError) && (
        <Card className="p-4 border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800">
          <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error || genError}</span>
          </div>
        </Card>
      )}
    </div>
  )
}
