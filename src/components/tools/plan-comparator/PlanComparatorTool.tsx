'use client'

import { useEffect, useState } from 'react'
import { useAIStream } from '@/hooks/useAIStream'
import { useUsageLimits } from '@/hooks/useUsageLimits'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  Brain,
  Loader2,
  CheckCircle,
  Copy,
  Download,
  Scale,
  AlertCircle
} from 'lucide-react'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
// import { LoadingSteps } from '@/components/tools/LoadingSteps'
import { ChatStreamingUI } from '@/components/tools/ChatStreamingUI'
import { useScrollAnimation } from '@/lib/gsap/animations'
import { ExportOptionsDialog, type ExportFormat } from '@/components/tools/ExportOptionsDialog'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { exportToWord, downloadWordFile } from '@/lib/word-export'
import { ShareButton } from '@/components/tools/ShareButton'
import { getExportOptionsForPlan, normalizePlanTier } from '@/lib/export-branding'
import { useUser } from '@clerk/nextjs'
import { MarkdownSkeleton } from '@/components/tools/MarkdownSkeleton'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { useSearchParams } from 'next/navigation'
import { RecentPanel } from '@/components/tools/RecentPanel'

export function PlanComparatorTool() {
  const [input, setInput] = useState('')
  const { start, isStreaming, error: streamError, stage, cancel } = useAIStream()
  const { refresh: refreshUsage } = useUsageLimits()
  const [result, setResult] = useState<{ markdown: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const inputAnimRef = useScrollAnimation('fadeIn')
  const resultAnimRef = useScrollAnimation('slideUp')
  const { user } = useUser()
  const [exportOpen, setExportOpen] = useState(false)

  const { save, getById } = useToolHistory('plan-comparator')
  const search = useSearchParams()

  useEffect(() => {
    const openId = search.get('open')
    if (!openId) return
    const item = getById(openId)
    if (item) {
      setInput(item.input)
      setResult({ markdown: item.output })
    }
  }, [search, getById])

  const handleCompare = async () => {
    if (!input.trim()) return
    setError(null)
    setResult({ markdown: '' })

    let buffer = ''
    const res = await start('plan-comparator', input, {
      quality: 'standard',
      onChunk: (chunk) => {
        buffer += chunk
        setResult({ markdown: buffer })
      },
      onComplete: async () => { await refreshUsage().catch(()=>{}) }
    })
    if (!res.ok) {
      setError(streamError || 'Failed to compare plans. Please try again.')
    } else {
      const title = (input.split('\n')[0] || 'Plan Comparison').slice(0, 80)
      save({ title, input, output: buffer })
    }
  }

  const handleCopy = () => {
    if (result?.markdown) {
      navigator.clipboard.writeText(result.markdown)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const doExport = async ({ filename, company, format }: { filename: string; company?: string; format: ExportFormat }) => {
    if (!result?.markdown) return
    const planTier = normalizePlanTier(user?.publicMetadata?.plan)
    const branding = getExportOptionsForPlan(planTier)
    const title = 'Plan Comparison'
    if (format === 'pdf') {
      const bytes = await exportToPDF({
        title,
        content: result.markdown,
        subject: 'Plan Comparison',
        companyName: company,
        includeBranding: branding.pdf.includeBranding,
        watermark: branding.pdf.watermark,
        watermarkText: branding.pdf.watermarkText,
      })
      downloadPDF(bytes, filename.endsWith('.pdf') ? filename : `${filename}.pdf`)
    } else {
      const blob = await exportToWord({
        title,
        content: result.markdown,
        subject: 'Plan Comparison',
        includeBranding: branding.word.includeBranding,
      })
      downloadWordFile(blob, filename.endsWith('.docx') ? filename : `${filename}.docx`)
    }
    setExportOpen(false)
  }

  return (
    <div className="space-y-6">
  <Card ref={inputAnimRef} className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300 will-change-transform">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <Scale className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Paste Plans to Compare</h2>
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste multiple plans or strategies separated by \n---\n"
            className="min-h-[160px]"
            disabled={isStreaming}
          />
          <Button
            onClick={handleCompare}
            disabled={isStreaming || !input.trim()}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
          >
            {isStreaming ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                {stage === 'generating' ? 'Generating...' : 'Comparing Plans...'}
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-3" />
                Compare Plans
              </>
            )}
          </Button>
          {isStreaming && (
            <Button variant="ghost" onClick={cancel} className="w-full mt-2">Cancel</Button>
          )}
        </div>
      </Card>

  {isStreaming && (
    <ChatStreamingUI generating={isStreaming} onSend={async ()=>{}} placeholder="Comparing plans..." />
  )}


  {result && (
  <Card ref={resultAnimRef} className="p-8 shadow-xl border-0 bg-gradient-to-br from-background to-muted/5 will-change-transform">
          <Tabs defaultValue="comparison" className="w-full">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <h3 className="text-xl font-semibold">Comparison Ready</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy} className="flex items-center space-x-2">
                  {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </Button>
                <Button variant="outline" size="sm" disabled={isStreaming} onClick={() => setExportOpen(true)} className="flex items-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed">
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </Button>
                {result?.markdown && (
                  <ShareButton title="Plan Comparison" text={result.markdown.slice(0, 500)} />
                )}
              </div>
            </div>
            <TabsList>
              <TabsTrigger value="comparison">Comparison</TabsTrigger>
            </TabsList>
            <TabsContent value="comparison" className="mt-6">
              <div className="rounded-xl border border-border bg-card/50 p-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
                {isStreaming && !result.markdown ? (
                  <MarkdownSkeleton lines={16} />
                ) : (
                  <div className="transition-opacity duration-300 opacity-100">
                    <MarkdownRenderer content={result.markdown} />
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}

      <ExportOptionsDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        onConfirm={doExport}
        planTier={(user?.publicMetadata?.plan as 'Free' | 'Starter' | 'Pro') || 'Free'}
        defaultFormat="pdf"
      />

      <RecentPanel
        tool="plan-comparator"
        onSelect={(item) => setResult({ markdown: item.output })}
      />

  {(error || streamError) && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Comparison Failed</p>
    <p>{error || streamError}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default PlanComparatorTool
