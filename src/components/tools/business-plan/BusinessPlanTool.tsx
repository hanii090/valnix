'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { FC } from 'react'
import { useAIStream } from '@/hooks/useAIStream'
import { useUsageLimits } from '@/hooks/useUsageLimits'
import {
  Brain,
  Loader2,
  CheckCircle,
  Copy,
  Download,
  FileText,
  Target,
  DollarSign,
  AlertCircle
} from 'lucide-react'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { exportToWord, downloadWordFile } from '@/lib/word-export'
import { getExportOptionsForPlan, normalizePlanTier } from '@/lib/export-branding'
import { ExportOptionsDialog, type ExportFormat } from '@/components/tools/ExportOptionsDialog'
import { useUser } from '@clerk/nextjs'
// import { LoadingSteps } from '@/components/tools/LoadingSteps'
import { ChatStreamingUI } from '@/components/tools/ChatStreamingUI'
import { MarkdownSkeleton } from '@/components/tools/MarkdownSkeleton'
import { ShareButton } from '@/components/tools/ShareButton'
import { FollowUpBox } from '@/components/tools/FollowUpBox'
import { Textarea } from '@/components/ui/textarea'
import { DocumentToolbar } from '@/components/tools/DocumentToolbar'
import { useToolHistory } from '@/lib/hooks/useHistory'
import { useSearchParams } from 'next/navigation'
import { RecentPanel } from '@/components/tools/RecentPanel'

interface BusinessPlan {
  executiveSummary: string
  marketAnalysis: {
    targetMarket: string
    marketSize: string
    trends: string[]
    competition: string
  }
  businessModel: {
    revenueStreams: string[]
    costStructure: string[]
    keyMetrics: string[]
  }
  financials: {
    startupCosts: number
    monthlyExpenses: number
    revenueProjections: {
      year1: number
      year2: number
      year3: number
    }
    breakEvenPoint: string
  }
  strategy: {
    marketingPlan: string
    salesStrategy: string
    growthPlan: string
  }
  recommendations: string[]
}

export const BusinessPlanTool: FC = () => {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<{
    markdown: string
    plan: BusinessPlan
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [wrap, setWrap] = useState(true)
  const { start, isStreaming, error: streamError, stage, cancel } = useAIStream()
  const { canUse, loading: usageLoading, planName, refresh: refreshUsage } = useUsageLimits()
  const { user } = useUser()
  const [exportOpen, setExportOpen] = useState(false)
  const { save, getById } = useToolHistory('business-plan')
  const search = useSearchParams()

  useEffect(() => {
    const openId = search.get('open')
    if (!openId) return
    const item = getById(openId)
    if (item) {
      setInput(item.input)
      setResult({ markdown: item.output, plan: emptyPlan() })
    }
  }, [search, getById])

  const emptyPlan = (): BusinessPlan => ({
    executiveSummary: '',
    marketAnalysis: {
      targetMarket: '',
      marketSize: '',
      trends: [],
      competition: ''
    },
    businessModel: {
      revenueStreams: [],
      costStructure: [],
      keyMetrics: []
    },
    financials: {
      startupCosts: 0,
      monthlyExpenses: 0,
      revenueProjections: { year1: 0, year2: 0, year3: 0 },
      breakEvenPoint: ''
    },
    strategy: { marketingPlan: '', salesStrategy: '', growthPlan: '' },
    recommendations: []
  })

  const extractTitle = (markdown: string, fallback = 'Business Plan') => {
    const m = markdown.match(/^#\s+(.+)$/m)
    if (m && m[1]) return m[1].trim()
    return (input.split(/\n/)[0] || fallback).slice(0, 80)
  }

  const handleGenerate = async () => {
    if (canUse === false) {
      setError('Daily limit reached. Please upgrade to continue.')
      return
    }
    if (!input.trim()) return
    setError(null)

    try {
      // Initialize empty result to start streaming markdown into it
      setResult({
        markdown: '',
        plan: {
          executiveSummary: '',
          marketAnalysis: {
            targetMarket: '',
            marketSize: '',
            trends: [],
            competition: ''
          },
          businessModel: {
            revenueStreams: [],
            costStructure: [],
            keyMetrics: []
          },
          financials: {
            startupCosts: 0,
            monthlyExpenses: 0,
            revenueProjections: {
              year1: 0,
              year2: 0,
              year3: 0
            },
            breakEvenPoint: ''
          },
          strategy: {
            marketingPlan: '',
            salesStrategy: '',
            growthPlan: ''
          },
          recommendations: []
        }
      })

      let buffer = ''
      const res = await start('business-plan', input, {
        quality: 'comprehensive',
        onChunk: (chunk) => {
          buffer += chunk
          setResult((prev) => (prev ? { ...prev, markdown: buffer } : null))
        },
        onComplete: async () => { await refreshUsage().catch(()=>{}) }
      })

      if (!res.ok) {
        setError(streamError || 'Failed to generate business plan. Please try again.')
      } else {
        // Save to history on success
        const title = extractTitle(buffer)
        save({ title, input, output: buffer })
      }
  } catch {
      setError('Failed to generate business plan. Please try again.')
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
    const title = 'Business Plan'
    if (format === 'pdf') {
      const bytes = await exportToPDF({
        title,
        content: result.markdown,
        subject: 'Business Plan Report',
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
        subject: 'Business Plan Report',
    includeBranding: branding.word.includeBranding,
      })
      downloadWordFile(blob, filename.endsWith('.docx') ? filename : `${filename}.docx`)
    }
    setExportOpen(false)
  }

  const askFollowUp = async (question: string) => {
    if (!result?.markdown) throw new Error('Generate a plan first')
    let buffer = result.markdown + "\n\n---\n\n" // keep original, append follow-up
    const res = await start('business-plan', `${result.markdown}\n\nFollow-up question: ${question}`, {
      quality: 'standard',
      onChunk: (chunk) => {
        buffer += chunk
        setResult((prev) => (prev ? { ...prev, markdown: buffer } : null))
      }
    })
    if (!res.ok) throw new Error('Failed to get follow-up response')
    return buffer
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount)
  }

  return (
    <div className="space-y-6">
  {/* Input Section */}
  <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300 will-change-transform">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Describe Your Business</h2>
          </div>
          
            <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your business idea, target market, revenue model, and growth plans..."
              className="min-h-[160px]"
            disabled={isStreaming}
          />

          <Button
            onClick={handleGenerate}
            disabled={isStreaming || !input.trim() || canUse === false || usageLoading}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
          >
            {isStreaming ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                {stage === 'generating' ? 'Generating...' : 'Creating Plan...'}
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-3" />
                {canUse === false ? 'Limit Reached' : 'Generate Business Plan'}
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

      {/* Recent Panel */}
      <RecentPanel
        tool="business-plan"
        onSelect={(item) => {
          if (isStreaming) cancel()
          setInput(item.input)
          setError(null)
          setResult({ markdown: item.output, plan: emptyPlan() })
        }}
      />

  {isStreaming && (
    <ChatStreamingUI generating={isStreaming} onSend={async ()=>{}} placeholder="Generating business plan..." />
  )}

      {/* Results Section */}
      {result && (
  <Card className="p-8 shadow-xl border-0 bg-gradient-to-br from-background to-muted/5 will-change-transform">
          <Tabs defaultValue="plan" className="w-full">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <h3 className="text-xl font-semibold">Plan Generated</h3>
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
                  <ShareButton title="Business Plan" text={result.markdown.slice(0, 500)} />
                )}
              </div>
            </div>

            <TabsList>
              <TabsTrigger value="plan">Business Plan</TabsTrigger>
              <TabsTrigger value="financials">Financials</TabsTrigger>
              <TabsTrigger value="strategy">Strategy</TabsTrigger>
            </TabsList>

            <TabsContent value="plan" className="mt-6">
              <div className="space-y-3">
                <DocumentToolbar title="Business Plan" content={result.markdown} onWrapToggle={setWrap} />
                <div className="rounded-xl border border-border bg-card/50 p-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
                {isStreaming && !result.markdown ? (
                  <MarkdownSkeleton lines={20} />
                ) : (
                  <div className={`transition-opacity duration-300 opacity-100 ${wrap ? 'whitespace-pre-wrap' : 'whitespace-pre'}`}>
                    <MarkdownRenderer content={result.markdown} />
                  </div>
                )}
              </div>
              </div>
              <div className="mt-6">
                <FollowUpBox onAsk={askFollowUp} />
              </div>
            </TabsContent>

            <TabsContent value="financials" className="mt-6">
              <div className="grid gap-6">
                <Card className="p-6">
                  <h4 className="text-lg font-semibold mb-4">Financial Overview</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h5 className="font-medium mb-3">Initial Investment</h5>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <span className="text-sm text-muted-foreground">Startup Costs</span>
                          <span className="font-medium">{formatCurrency(result.plan.financials.startupCosts)}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <span className="text-sm text-muted-foreground">Monthly Expenses</span>
                          <span className="font-medium">{formatCurrency(result.plan.financials.monthlyExpenses)}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium mb-3">Revenue Projections</h5>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <span className="text-sm text-muted-foreground">Year 1</span>
                          <span className="font-medium text-green-500">{formatCurrency(result.plan.financials.revenueProjections.year1)}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <span className="text-sm text-muted-foreground">Year 2</span>
                          <span className="font-medium text-green-500">{formatCurrency(result.plan.financials.revenueProjections.year2)}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <span className="text-sm text-muted-foreground">Year 3</span>
                          <span className="font-medium text-green-500">{formatCurrency(result.plan.financials.revenueProjections.year3)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h4 className="text-lg font-semibold mb-4">Business Model</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <h5 className="font-medium mb-3">Revenue Streams</h5>
                      <ul className="space-y-2">
                        {result.plan.businessModel.revenueStreams.map((stream, index) => (
                          <li key={index} className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <DollarSign className="w-4 h-4 text-green-500" />
                            <span>{stream}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-medium mb-3">Cost Structure</h5>
                      <ul className="space-y-2">
                        {result.plan.businessModel.costStructure.map((cost, index) => (
                          <li key={index} className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <AlertCircle className="w-4 h-4 text-red-500" />
                            <span>{cost}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-medium mb-3">Key Metrics</h5>
                      <ul className="space-y-2">
                        {result.plan.businessModel.keyMetrics.map((metric, index) => (
                          <li key={index} className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <Target className="w-4 h-4 text-blue-500" />
                            <span>{metric}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="strategy" className="mt-6">
              <div className="grid gap-4">
                <Card className="p-6">
                  <h4 className="text-lg font-semibold mb-4">Marketing Plan</h4>
                  <p className="text-muted-foreground">{result.plan.strategy.marketingPlan}</p>
                </Card>
                <Card className="p-6">
                  <h4 className="text-lg font-semibold mb-4">Sales Strategy</h4>
                  <p className="text-muted-foreground">{result.plan.strategy.salesStrategy}</p>
                </Card>
                <Card className="p-6">
                  <h4 className="text-lg font-semibold mb-4">Growth Plan</h4>
                  <p className="text-muted-foreground">{result.plan.strategy.growthPlan}</p>
                </Card>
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

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Generation Failed</p>
            <p>{error}</p>
          </div>
        </div>
      )}
    </div>
  )
}
