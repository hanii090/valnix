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
  TrendingUp,
  Users,
  Target,
  AlertCircle
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'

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
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    markdown: string
    analysis: MarketAnalysis
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleValidate = async () => {
    if (!input.trim()) return

    setLoading(true)
    setError(null)

    try {
      // In Phase 1, we'll mock the validation response
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setResult({
        markdown: "# Market Validation Report\n\n## Market Overview\nComprehensive analysis of your target market...",
        analysis: {
          marketSize: {
            tam: 5000000000,
            sam: 1000000000,
            som: 100000000
          },
          targetMarket: {
            segments: [{
              name: "Small Business Owners",
              size: 500000,
              characteristics: ["Tech-savvy", "Growth-focused"]
            }],
            demographics: ["Age 25-45", "Urban areas"],
            psychographics: ["Innovation-oriented", "Value efficiency"]
          },
          problemValidation: {
            problems: [{
              description: "Inefficient process management",
              severity: "high",
              frequency: "Daily",
              currentSolutions: ["Manual spreadsheets", "Basic tools"]
            }],
            marketGaps: ["No integrated solution", "Poor user experience"]
          },
          recommendations: [
            "Focus on small business segment",
            "Emphasize automation features"
          ]
        }
      })
    } catch (err) {
      setError('Failed to generate market validation. Please try again.')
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
            <TrendingUp className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Describe Your Market</h2>
          </div>
          
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your target market, including customer segments, market size, and the problems you're solving..."
            className="w-full h-40 p-4 border-2 rounded-xl resize-none focus:ring-2 focus:ring-brand focus:border-brand transition-all duration-200"
            disabled={loading}
          />

          <Button
            onClick={handleValidate}
            disabled={loading || !input.trim()}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                Analyzing Market...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-3" />
                Validate Market
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Results Section */}
      {result && (
        <Card className="p-8 shadow-xl border-0 bg-gradient-to-br from-background to-muted/5">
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

                <div className="prose prose-lg dark:prose-invert max-w-none">
                  <ReactMarkdown>{result.markdown}</ReactMarkdown>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="segments" className="mt-6">
              <div className="grid gap-4">
                {result.analysis.targetMarket.segments.map((segment, index) => (
                  <Card key={index} className="p-6">
                    <h4 className="text-lg font-semibold mb-4">{segment.name}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Market Size</p>
                        <p className="text-xl font-semibold text-green-500">{formatCurrency(segment.size)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Key Characteristics</p>
                        <ul className="list-disc list-inside space-y-1">
                          {segment.characteristics.map((char, i) => (
                            <li key={i} className="text-sm">{char}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="problems" className="mt-6">
              <div className="grid gap-4">
                {result.analysis.problemValidation.problems.map((problem, index) => (
                  <Card key={index} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <h4 className="text-lg font-semibold">{problem.description}</h4>
                      <Badge variant={
                        problem.severity === 'high' ? 'destructive' :
                        problem.severity === 'medium' ? 'default' :
                        'secondary'
                      }>
                        {problem.severity} severity
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
