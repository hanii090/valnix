'use client'

import { useEffect, useState } from 'react'
import { useAIStream } from '@/hooks/useAIStream'
import { useUsageLimitsContext } from '@/components/providers/UsageLimitsProvider'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import {
  Brain,
  Loader2,
  CheckCircle,
  Copy,
  Download,
  
  TrendingUp,
  AlertCircle
} from 'lucide-react'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { exportToWord, downloadWordFile } from '@/lib/word-export'
import { ShareButton } from '@/components/tools/ShareButton'
import { getExportOptionsForPlan, normalizePlanTier } from '@/lib/export-branding'
import { ExportOptionsDialog, type ExportFormat } from '@/components/tools/ExportOptionsDialog'
import { useUser } from '@clerk/nextjs'
// import { LoadingSteps } from '@/components/tools/LoadingSteps'
import { ChatStreamingUI } from '@/components/tools/ChatStreamingUI'
import { useScrollAnimation } from '@/lib/gsap/animations'
import { MarkdownSkeleton } from '@/components/tools/MarkdownSkeleton'
import { Textarea } from '@/components/ui/textarea'
import { DocumentToolbar } from '@/components/tools/DocumentToolbar'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { useSearchParams } from 'next/navigation'
import { RecentPanel } from '@/components/tools/RecentPanel'

interface MarketAnalysis {
  marketSize: {
    tam: number
    sam: number
    som: number
  }
  targetMarket: {
    segments: Array<{
      name: string
      size: number
      characteristics: string[]
    }>
    demographics: string[]
    psychographics: string[]
  }
  problemValidation: {
    problems: Array<{
      description: string
      severity: 'high' | 'medium' | 'low'
      frequency: string
      currentSolutions: string[]
    }>
    marketGaps: string[]
  }
  recommendations: string[]
}

export function MarketValidationTool() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<{
    markdown: string
    analysis: MarketAnalysis
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
    const { start, isStreaming, error: streamError, stage, cancel } = useAIStream()
  const { canUse, planName, loading: usageLoading, refresh: refreshUsage } = useUsageLimitsContext()
  const [copied, setCopied] = useState(false)
  const { user } = useUser()
  const [exportOpen, setExportOpen] = useState(false)
  const inputAnimRef = useScrollAnimation('fadeIn')
  const resultAnimRef = useScrollAnimation('slideUp')
  const [wrap, setWrap] = useState(true)
  const { save, getById } = useToolHistory('market-validation')
  const search = useSearchParams()

  useEffect(() => {
    const openId = search.get('open')
    if (!openId) return
    const item = getById(openId)
    if (item) {
      setInput(item.input)
      setResult({
        markdown: item.output,
        analysis: {
          marketSize: { tam: 0, sam: 0, som: 0 },
          targetMarket: { segments: [], demographics: [], psychographics: [] },
          problemValidation: { problems: [], marketGaps: [] },
          recommendations: []
        }
      })
    }
  }, [search, getById])

  const extractTitle = (markdown: string, fallback = 'Market Validation') => {
    const m = markdown.match(/^#\s+(.+)$/m)
    if (m && m[1]) return m[1].trim()
    return (input.split(/\n/)[0] || fallback).slice(0, 80)
  }

  const handleValidate = async () => {
    if (canUse === false) {
      setError('Daily limit reached. Please upgrade to continue.')
      return
    }
    if (!input.trim()) return
    setError(null)

    try {
      // Start real streaming generation
      setResult({
        markdown: '',
        analysis: {
          marketSize: { tam: 0, sam: 0, som: 0 },
          targetMarket: { segments: [], demographics: [], psychographics: [] },
          problemValidation: { problems: [], marketGaps: [] },
          recommendations: []
        }
      })

      let buffer = ''
      const res = await start('market-validation', input, {
        quality: 'comprehensive',
        onChunk: (chunk) => {
          buffer += chunk
          setResult((prev) => (prev ? { ...prev, markdown: buffer } : null))
        },
        onComplete: async () => { await refreshUsage().catch(()=>{}) }
      })

      if (!res.ok) {
        setError(streamError || 'Failed to generate market validation. Please try again.')
      } else {
        const title = extractTitle(buffer)
        save({ title, input, output: buffer })
      }
  } catch {
      setError('Failed to generate market validation. Please try again.')
    } finally {
      // no-op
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
    const title = 'Market Validation'
    if (format === 'pdf') {
      const bytes = await exportToPDF({
        title,
        content: result.markdown,
        subject: 'Market Validation Report',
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
        subject: 'Market Validation Report',
        includeBranding: branding.word.includeBranding,
      })
      downloadWordFile(blob, filename.endsWith('.docx') ? filename : `${filename}.docx`)
    }
    setExportOpen(false)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Input Section */}
  <Card ref={inputAnimRef} className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300 will-change-transform">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <TrendingUp className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Describe Your Market</h2>
          </div>
          
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your target market, including customer segments, market size, and the problems you're solving..."
            className="min-h-[10rem] resize-none"
            disabled={isStreaming}
          />

          <Button
            onClick={handleValidate}
            disabled={isStreaming || !input.trim() || canUse === false || usageLoading}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
          >
            {isStreaming ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                {stage === 'generating' ? 'Generating...' : 'Analyzing Market...'}
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-3" />
                {canUse === false ? 'Limit Reached' : 'Validate Market'}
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

  {/* Micro interaction loading steps */}
  {isStreaming && (
    <ChatStreamingUI generating={isStreaming} onSend={async ()=>{}} placeholder="Validating market..." />
  )}

      {/* Results Section */}
      {result && (
  <Card ref={resultAnimRef} className="p-8 shadow-xl border-0 bg-gradient-to-br from-background to-muted/5 will-change-transform">
          <Tabs defaultValue="overview" className="w-full">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <h3 className="text-xl font-semibold">Validation Complete</h3>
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
                  onClick={() => setExportOpen(true)}
                  className="flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </Button>
                {result?.markdown && (
                  <ShareButton title="Market Validation" text={result.markdown.slice(0, 500)} />
                )}
              </div>
            </div>

            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="segments">Market Segments</TabsTrigger>
              <TabsTrigger value="problems">Problem Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              <div className="grid gap-6">
                <Card className="p-6">
                  <h4 className="text-lg font-semibold mb-4">Market Size Analysis</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Total Addressable Market</p>
                      <p className="text-2xl font-semibold text-green-500">{formatCurrency(result.analysis.marketSize.tam)}</p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Serviceable Available Market</p>
                      <p className="text-2xl font-semibold text-green-500">{formatCurrency(result.analysis.marketSize.sam)}</p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Serviceable Obtainable Market</p>
                      <p className="text-2xl font-semibold text-green-500">{formatCurrency(result.analysis.marketSize.som)}</p>
                    </div>
                  </div>
                </Card>

                <div className="space-y-3">
                  <DocumentToolbar title="Market Validation" content={result.markdown} onWrapToggle={setWrap} />
                  <div className="rounded-xl border border-border bg-card/50 p-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
                  {isStreaming && !result.markdown ? (
                    <MarkdownSkeleton lines={18} />
                  ) : (
                    <div className={`transition-opacity duration-300 opacity-100 ${wrap ? 'whitespace-pre-wrap' : 'whitespace-pre'}`}>
                      <MarkdownRenderer content={result.markdown} />
                    </div>
                  )}
                </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="segments" className="mt-6">
              <div className="grid gap-4">
                {result.analysis.targetMarket.segments.length === 0 && (
                  <p className="text-sm text-muted-foreground">Structured segment breakdowns will appear here when available.</p>
                )}
                {result.analysis.targetMarket.segments.map((segment, index) => (
                  <Card key={index} className="p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <h4 className="text-lg font-semibold">{segment.name}</h4>
                      <div className="text-sm text-muted-foreground">Size: <span className="font-medium text-green-500">{formatCurrency(segment.size)}</span></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">Key Characteristics</p>
                      <ul className="list-disc list-inside space-y-1">
                        {segment.characteristics.map((char, i) => (
                          <li key={i} className="text-sm text-muted-foreground">{char}</li>
                        ))}
                      </ul>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="problems" className="mt-6">
              {canUse === false && (
                <div className="text-xs text-center text-red-500 font-medium mb-2">Daily limit reached on {planName}. <a href="/pricing" className="underline">Upgrade</a></div>
              )}
              <div className="grid gap-4">
                {result.analysis.problemValidation.problems.length === 0 && (
                  <p className="text-sm text-muted-foreground">Detailed problem validation items will appear here when available.</p>
                )}
                {result.analysis.problemValidation.problems.map((problem, index) => (
                  <Card key={index} className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-base font-semibold mb-1">Problem #{index + 1}</h4>
                        <p className="text-sm text-muted-foreground">{problem.description}</p>
                      </div>
                      <Badge variant={
                        problem.severity === 'high' ? 'destructive' :
                        problem.severity === 'medium' ? 'default' : 'secondary'
                      } className="capitalize">
                        {problem.severity} severity
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm font-medium mb-2">Frequency</p>
                        <p className="text-sm text-muted-foreground">{problem.frequency}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-2">Current Solutions</p>
                        <ul className="list-disc list-inside space-y-1">
                          {problem.currentSolutions.map((solution, i) => (
                            <li key={i} className="text-sm text-muted-foreground">{solution}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}

        {/* Recent Panel */}
        <RecentPanel
          tool="market-validation"
          onSelect={(item) => {
            if (isStreaming) cancel()
            setInput(item.input)
            setError(null)
            setResult({
              markdown: item.output,
              analysis: {
                marketSize: { tam: 0, sam: 0, som: 0 },
                targetMarket: { segments: [], demographics: [], psychographics: [] },
                problemValidation: { problems: [], marketGaps: [] },
                recommendations: []
              }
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
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Validation Failed</p>
            <p>{error}</p>
          </div>
        </div>
      )}
    </div>
  )
}
