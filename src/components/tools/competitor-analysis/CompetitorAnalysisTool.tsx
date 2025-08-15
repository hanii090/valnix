'use client'

import { useEffect, useState } from 'react'
import { useAIStream } from '@/hooks/useAIStream'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Brain, Loader2, CheckCircle, Copy, Download, AlertCircle } from 'lucide-react'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
import { MarkdownSkeleton } from '@/components/tools/MarkdownSkeleton'
// Deprecated progress steps replaced with chat-style streaming UI
// import { LoadingSteps } from '@/components/tools/LoadingSteps'
import { ChatStreamingUI } from '@/components/tools/ChatStreamingUI'
import { GeneratedContentPanel } from '@/components/tools/GeneratedContentPanel'
import { useScrollAnimation } from '@/lib/gsap/animations'
import { ExportOptionsDialog, type ExportFormat } from '@/components/tools/ExportOptionsDialog'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { exportToWord, downloadWordFile } from '@/lib/word-export'
import { getExportOptionsForPlan, normalizePlanTier } from '@/lib/export-branding'
import { useUser } from '@clerk/nextjs'
import { ShareButton } from '@/components/tools/ShareButton'
import { DocumentToolbar } from '@/components/tools/DocumentToolbar'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { useSearchParams } from 'next/navigation'
import { RecentPanel } from '@/components/tools/RecentPanel'

interface Competitor {
  name: string
  url?: string
  description: string
  strengths: string[]
  weaknesses: string[]
  targetMarket: string
  pricing?: string
}

export function CompetitorAnalysisTool() {
  const [input, setInput] = useState('')
  const { start, isStreaming, error: streamError, stage, cancel } = useAIStream()
  const { canUse, planName, loading: usageLoading, refresh: refreshUsage } = useUsageLimitsContext()
  const [result, setResult] = useState<{ 
    markdown: string
    competitors: Competitor[]
    summary: string
    recommendations: string[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [wrap, setWrap] = useState(true)
  const inputAnimRef = useScrollAnimation('fadeIn')
  const resultAnimRef = useScrollAnimation('slideUp')
  const { user } = useUser()
  const [exportOpen, setExportOpen] = useState(false)
  const { save, getById } = useToolHistory('competitor-analysis')
  const search = useSearchParams()

  useEffect(() => {
    const openId = search.get('open')
    if (!openId) return
    const item = getById(openId)
    if (item) {
      setInput(item.input)
      setResult({
        markdown: item.output,
        competitors: [],
        summary: '',
        recommendations: []
      })
    }
  }, [search, getById])

  const extractTitle = (markdown: string, fallback = 'Competitor Analysis') => {
    const m = markdown.match(/^#\s+(.+)$/m)
    if (m && m[1]) return m[1].trim()
    return (input.split(/\n/)[0] || fallback).slice(0, 80)
  }

  const handleAnalyze = async () => {
    if (canUse === false) {
      setError('Daily limit reached. Please upgrade to continue.')
      return
    }
    if (!input.trim()) return
    setError(null)
    setResult({
      markdown: '',
      competitors: [],
      summary: '',
      recommendations: []
    })

    let buffer = ''
    const res = await start('competitor-analysis', input, {
      quality: 'standard',
      onChunk: (chunk) => {
        buffer += chunk
        setResult((prev) => prev ? { ...prev, markdown: buffer } : null)
      },
      onComplete: async () => { await refreshUsage().catch(()=>{}) }
    })

    if (!res.ok) {
      setError(streamError || 'Failed to generate analysis. Please try again.')
    } else {
      const title = extractTitle(buffer)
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
    const title = 'Competitor Analysis'
    if (format === 'pdf') {
      const bytes = await exportToPDF({
        title,
        content: result.markdown,
        subject: 'Competitor Analysis Report',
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
        subject: 'Competitor Analysis Report',
        includeBranding: branding.word.includeBranding,
      })
      downloadWordFile(blob, filename.endsWith('.docx') ? filename : `${filename}.docx`)
    }
    setExportOpen(false)
  }

  return (
    <div className="space-y-6">
      {/* Input Section */}
  <Card ref={inputAnimRef} className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300 will-change-transform">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <Brain className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Describe Your Competitors</h2>
          </div>
          
            <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="List your main competitors and describe their offerings, target market, and key features..."
              className="min-h-[160px]"
            disabled={isStreaming}
          />

          <Button
            onClick={handleAnalyze}
            disabled={isStreaming || !input.trim() || canUse === false || usageLoading}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
          >
            {isStreaming ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                {stage === 'generating' ? 'Generating...' : 'Analyzing Competitors...'}
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-3" />
                {canUse === false ? 'Limit Reached' : 'Generate Analysis'}
              </>
            )}
          </Button>
          {canUse === false && (
            <div className="text-xs text-center text-red-500 font-medium">Daily limit reached on {planName}. <a href="/pricing" className="underline">Upgrade</a></div>
          )}
          {isStreaming && (
            <Button variant="ghost" onClick={cancel} className="w-full mt-2">Cancel</Button>
          )}
        </div>
      </Card>

  {/* Streaming UI (replaces legacy step loader) */}
  {isStreaming && (
    <ChatStreamingUI
      generating={isStreaming}
      onSend={async () => { /* no-op during generation */ }}
      placeholder="Generating competitor insights..."
    />
  )}

      {/* Results Section */}
      {result && (
  <GeneratedContentPanel raw={result.markdown} title="Competitor Analysis" >
    <Card ref={resultAnimRef} className="p-4 shadow-none border-0 bg-transparent">
          <Tabs defaultValue="analysis" className="w-full">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <h3 className="text-xl font-semibold">Analysis Complete</h3>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="flex items-center space-x-2"
                >
                  {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isStreaming}
                  onClick={() => setExportOpen(true)}
                  className="flex items-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </Button>
                {result?.markdown && (
                  <ShareButton title="Competitor Analysis" text={result.markdown.slice(0, 500)} />
                )}
              </div>
            </div>

            <TabsList>
              <TabsTrigger value="analysis">Analysis</TabsTrigger>
              <TabsTrigger value="competitors">Competitors</TabsTrigger>
              <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            </TabsList>

            <TabsContent value="analysis" className="mt-6">
              <div className="space-y-3">
                <DocumentToolbar title="Competitor Analysis" content={result.markdown} onWrapToggle={setWrap} />
                <div className="rounded-xl border border-border bg-card/50 p-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
                {isStreaming && !result.markdown ? (
                  <MarkdownSkeleton lines={16} />
                ) : (
                  <div className={`transition-opacity duration-300 opacity-100 ${wrap ? 'whitespace-pre-wrap' : 'whitespace-pre'}`}>
                    <MarkdownRenderer content={result.markdown} />
                  </div>
                )}
              </div>
              </div>
            </TabsContent>

            <TabsContent value="competitors" className="mt-6">
              <div className="grid gap-4">
                {result.competitors.length === 0 && (
                  <p className="text-sm text-muted-foreground">Structured competitor data will appear here when available.</p>
                )}
                {result.competitors.map((competitor, index) => (
                  <Card key={index} className="p-6 space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold mb-2">{competitor.name}</h4>
                      {competitor.description && <p className="text-muted-foreground mb-2">{competitor.description}</p>}
                      {competitor.pricing && <p className="text-xs text-muted-foreground">Pricing: {competitor.pricing}</p>}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="font-medium mb-2">Strengths</h5>
                        <ul className="list-disc list-inside space-y-1">
                          {competitor.strengths.map((s, i) => (
                            <li key={i} className="text-sm text-muted-foreground">{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-medium mb-2">Weaknesses</h5>
                        <ul className="list-disc list-inside space-y-1">
                          {competitor.weaknesses.map((w, i) => (
                            <li key={i} className="text-sm text-muted-foreground">{w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="recommendations" className="mt-6">
              {canUse === false && (
                <div className="text-xs text-center text-red-500 font-medium mb-2">Daily limit reached on {planName}. <a href="/pricing" className="underline">Upgrade</a></div>
              )}
              <Card className="p-6">
                <h4 className="text-lg font-semibold mb-4">Strategic Recommendations</h4>
                <ul className="space-y-4">
                  {result.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded-full bg-brand/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-brand text-sm">{index + 1}</span>
                      </div>
                      <p className="text-muted-foreground">{rec}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            </TabsContent>
          </Tabs>
        </Card>
  </GeneratedContentPanel>
      )}

        {/* Recent Panel */}
        <RecentPanel
          tool="competitor-analysis"
          onSelect={(item) => {
            if (isStreaming) cancel()
            setInput(item.input)
            setError(null)
            setResult({
              markdown: item.output,
              competitors: [],
              summary: '',
              recommendations: []
            })
          }}
        />

      <ExportOptionsDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        onConfirm={doExport}
        planTier={(user?.publicMetadata?.plan as 'Free' | 'Starter' | 'Pro') || 'Free'}
        defaultFormat="pdf"
      />

      {/* Error Message */}
      {(error || streamError) && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Analysis Failed</p>
            <p>{error || streamError}</p>
          </div>
        </div>
      )}
    </div>
  )
}
