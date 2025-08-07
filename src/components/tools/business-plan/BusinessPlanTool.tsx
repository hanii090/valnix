'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Brain,
  Loader2,
  CheckCircle,
  Copy,
  Download,
  Share,
  FileText,
  Target,
  Users,
  DollarSign,
  AlertCircle
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'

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

export function BusinessPlanTool() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    markdown: string
    plan: BusinessPlan
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleGenerate = async () => {
    if (!input.trim()) return

    setLoading(true)
    setError(null)

    try {
      // In Phase 1, we'll mock the response
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setResult({
        markdown: "# Business Plan\n\n## Executive Summary\nA compelling overview of the business opportunity...",
        plan: {
          executiveSummary: "A innovative business solution...",
          marketAnalysis: {
            targetMarket: "Small to medium businesses",
            marketSize: "$5B annually",
            trends: ["Digital transformation", "Remote work"],
            competition: "Analysis of key competitors..."
          },
          businessModel: {
            revenueStreams: ["Subscription model", "Professional services"],
            costStructure: ["Development", "Marketing", "Support"],
            keyMetrics: ["MRR", "CAC", "LTV"]
          },
          financials: {
            startupCosts: 250000,
            monthlyExpenses: 45000,
            revenueProjections: {
              year1: 500000,
              year2: 1500000,
              year3: 3000000
            },
            breakEvenPoint: "Month 18"
          },
          strategy: {
            marketingPlan: "Digital-first approach...",
            salesStrategy: "Product-led growth...",
            growthPlan: "International expansion..."
          },
          recommendations: [
            "Focus on product-market fit",
            "Invest in customer success"
          ]
        }
      })
    } catch (err) {
      setError('Failed to generate business plan. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (result?.markdown) {
      navigator.clipboard.writeText(result.markdown)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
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
      <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Describe Your Business</h2>
          </div>
          
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your business idea, target market, revenue model, and growth plans..."
            className="w-full h-40 p-4 border-2 rounded-xl resize-none focus:ring-2 focus:ring-brand focus:border-brand transition-all duration-200"
            disabled={loading}
          />

          <Button
            onClick={handleGenerate}
            disabled={loading || !input.trim()}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                Generating Plan...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-3" />
                Generate Business Plan
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Results Section */}
      {result && (
        <Card className="p-8 shadow-xl border-0 bg-gradient-to-br from-background to-muted/5">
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
                  className="flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <Share className="w-4 h-4" />
                  <span>Share</span>
                </Button>
              </div>
            </div>

            <TabsList>
              <TabsTrigger value="plan">Business Plan</TabsTrigger>
              <TabsTrigger value="financials">Financials</TabsTrigger>
              <TabsTrigger value="strategy">Strategy</TabsTrigger>
            </TabsList>

            <TabsContent value="plan" className="mt-6">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <ReactMarkdown>{result.markdown}</ReactMarkdown>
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
