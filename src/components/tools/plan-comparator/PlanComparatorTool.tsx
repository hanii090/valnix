'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Brain,
  Loader2,
  CheckCircle,
  Copy,
  Download,
  Share,
  Scale,
  AlertCircle
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'

export function PlanComparatorTool() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ markdown: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCompare = async () => {
    if (!input.trim()) return
    setLoading(true)
    setError(null)
    try {
      await new Promise((r) => setTimeout(r, 1700))
      setResult({
        markdown:
          '# Plan Comparison\n\n| Criteria | Plan A | Plan B | Winner |\n|---|---|---|---|\n| Market | High | Medium | A |\n| Risk | Medium | Low | B |\n\n## Recommendation\nBalanced approach with A for growth, B for risk.'
      })
    } catch {
      setError('Failed to compare plans. Please try again.')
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

  return (
    <div className="space-y-6">
      <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <Scale className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Paste Plans to Compare</h2>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste multiple plans or strategies separated by \n---\n"
            className="w-full h-40 p-4 border-2 rounded-xl resize-none focus:ring-2 focus:ring-brand focus:border-brand transition-all duration-200"
            disabled={loading}
          />
          <Button
            onClick={handleCompare}
            disabled={loading || !input.trim()}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                Comparing Plans...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-3" />
                Compare Plans
              </>
            )}
          </Button>
        </div>
      </Card>

      {result && (
        <Card className="p-8 shadow-xl border-0 bg-gradient-to-br from-background to-muted/5">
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
                <Button variant="outline" size="sm" className="flex items-center space-x-2">
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </Button>
                <Button variant="outline" size="sm" className="flex items-center space-x-2">
                  <Share className="w-4 h-4" />
                  <span>Share</span>
                </Button>
              </div>
            </div>
            <TabsList>
              <TabsTrigger value="comparison">Comparison</TabsTrigger>
            </TabsList>
            <TabsContent value="comparison" className="mt-6">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <ReactMarkdown>{result.markdown}</ReactMarkdown>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Comparison Failed</p>
            <p>{error}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default PlanComparatorTool
