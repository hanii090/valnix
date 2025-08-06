/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { AI_TOOLS } from '@/lib/openrouter'
import { TOOLS } from '@/lib/constants'
import { 
  Sparkles, 
  FileDown, 
  MessageSquare, 
  Brain, 
  Clock, 
  Zap,
  AlertCircle,
  CheckCircle,
  Loader2,
  Send,
  Copy,
  Share
} from 'lucide-react'
import { useGSAPAnimation } from '@/lib/gsap/animations'
import ReactMarkdown from 'react-markdown'

interface AIToolInterfaceProps {
  toolName: string
  onResult?: (result: any) => void
}

export function AIToolInterface({ toolName, onResult }: AIToolInterfaceProps) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [followUpQuestion, setFollowUpQuestion] = useState('')
  const [followUpLoading, setFollowUpLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const { fadeIn, staggerAnimation } = useGSAPAnimation()

  const tool = AI_TOOLS[toolName]
  const toolInfo = TOOLS.find(t => t.id === toolName)

  useEffect(() => {
    // Animate elements on mount
    fadeIn(undefined, 0.6, 0.2)
    staggerAnimation('.animate-stagger', 0.5, 0.1, 'slideUp')
  }, [])

  if (!tool || !toolInfo) {
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Tool Not Found</h3>
        <p className="text-muted-foreground">The requested tool could not be found.</p>
      </Card>
    )
  }

  const handleGenerate = async () => {
    if (!input.trim()) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName,
          userInput: input
        })
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 429) {
          setError('Usage limit exceeded. Please upgrade your plan to continue.')
        } else {
          setError(data.error || 'Failed to generate analysis')
        }
        return
      }

      setResult(data)
      onResult?.(data)
    } catch (error) {
      console.error('Generate error:', error)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleFollowUp = async () => {
    if (!followUpQuestion.trim() || !result?.metadata?.analysisId) return

    setFollowUpLoading(true)

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName,
          analysisId: result.metadata.analysisId,
          followUpQuestion
        })
      })

      const data = await response.json()

      if (response.ok) {
        setResult(prev => ({
          ...prev,
          markdown: data.markdown,
          metadata: data.metadata
        }))
        setFollowUpQuestion('')
      } else {
        setError(data.error || 'Failed to generate follow-up')
      }
    } catch (error) {
      console.error('Follow-up error:', error)
      setError('Network error. Please try again.')
    } finally {
      setFollowUpLoading(false)
    }
  }

  const handleExportPDF = async () => {
    if (!result?.metadata?.analysisId) return

    try {
      const response = await fetch('/api/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisId: result.metadata.analysisId
        })
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${tool.name}_${new Date().toISOString().split('T')[0]}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        const data = await response.json()
        setError(data.error || 'Failed to export PDF')
      }
    } catch (error) {
      console.error('Export error:', error)
      setError('Failed to export PDF')
    }
  }

  const handleCopyResult = async () => {
    if (!result?.markdown) return
    
    try {
      await navigator.clipboard.writeText(result.markdown)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Copy error:', error)
    }
  }

  return (
    <div className="space-y-8">
      {/* Tool Header */}
      <div className="animate-stagger">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-brand to-brand-light rounded-2xl flex items-center justify-center text-3xl">
            {toolInfo.icon}
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              {tool.name}
            </h1>
            <p className="text-muted-foreground text-lg mt-1">
              {toolInfo.description}
            </p>
          </div>
        </div>
      </div>

      {/* Input Section */}
      <Card className="animate-stagger p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300">
        <div className="space-y-6">
          <div className="flex items-center space-x-3 mb-4">
            <Brain className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-semibold">Describe Your Business Idea</h2>
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Sparkles className="w-3 h-3" />
              <span>AI-Powered</span>
            </Badge>
          </div>

          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Tell us about your business idea in detail. The more specific you are, the better insights we can provide...

For example:
• What problem are you solving?
• Who is your target market?
• What makes your solution unique?
• What industry are you in?`}
              className="w-full h-40 p-4 border-2 rounded-xl resize-none focus:ring-2 focus:ring-brand focus:border-brand transition-all duration-200 text-sm leading-relaxed"
              disabled={loading}
            />
            <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
              {input.length} characters
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Generation Failed</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={loading || !input.trim()}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                Generating Your Analysis...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5 mr-3" />
                Generate {tool.name}
              </>
            )}
          </Button>

          {loading && (
            <div className="bg-muted/50 rounded-xl p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-2 h-2 bg-brand rounded-full animate-pulse" />
                <p className="text-sm font-medium">AI is analyzing your business idea...</p>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-gradient-to-r from-brand to-brand-light h-2 rounded-full animate-pulse" style={{ width: '65%' }} />
              </div>
              <p className="text-xs text-muted-foreground mt-2">This usually takes 30-60 seconds</p>
            </div>
          )}
        </div>
      </Card>

      {/* Results Section */}
      {result && (
        <Card className="animate-stagger p-8 shadow-xl border-0 bg-gradient-to-br from-background to-muted/5">
          <Tabs defaultValue="result" className="w-full">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <h3 className="text-xl font-semibold">Analysis Complete</h3>
                <Badge variant="outline" className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>Just now</span>
                </Badge>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <TabsList className="grid grid-cols-2 w-fit">
                  <TabsTrigger value="result" className="flex items-center space-x-2">
                    <FileDown className="w-4 h-4" />
                    <span>Results</span>
                  </TabsTrigger>
                  <TabsTrigger value="follow-up" className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4" />
                    <span>Follow-up</span>
                  </TabsTrigger>
                </TabsList>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyResult}
                    className="flex items-center space-x-2"
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportPDF}
                    className="flex items-center space-x-2"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>Export PDF</span>
                  </Button>
                </div>
              </div>
            </div>

            <TabsContent value="result" className="space-y-6">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => <h1 className="text-2xl font-bold mb-4 text-foreground">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-xl font-semibold mb-3 text-foreground">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-lg font-medium mb-2 text-foreground">{children}</h3>,
                    p: ({ children }) => <p className="mb-4 text-muted-foreground leading-relaxed">{children}</p>,
                    ul: ({ children }) => <ul className="mb-4 space-y-2">{children}</ul>,
                    li: ({ children }) => <li className="text-muted-foreground">{children}</li>,
                    table: ({ children }) => (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-muted-foreground/20 rounded-lg">{children}</table>
                      </div>
                    ),
                    th: ({ children }) => (
                      <th className="border border-muted-foreground/20 p-3 bg-muted/50 font-semibold text-left">{children}</th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-muted-foreground/20 p-3">{children}</td>
                    ),
                  }}
                >
                  {result.markdown}
                </ReactMarkdown>
              </div>
            </TabsContent>

            <TabsContent value="follow-up" className="space-y-6">
              <div className="bg-muted/30 rounded-xl p-6">
                <h4 className="font-semibold mb-4 flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Ask a Follow-up Question
                </h4>
                <div className="space-y-4">
                  <textarea
                    value={followUpQuestion}
                    onChange={(e) => setFollowUpQuestion(e.target.value)}
                    placeholder="Ask for more details, clarification, or additional analysis...

Examples:
• Can you provide more details about the competitive landscape?
• What are the key risks I should be aware of?
• How can I improve my value proposition?
• What metrics should I track for success?"
                    className="w-full h-32 p-4 border-2 rounded-xl resize-none focus:ring-2 focus:ring-brand focus:border-brand transition-all duration-200"
                    disabled={followUpLoading}
                  />

                  <Button
                    onClick={handleFollowUp}
                    disabled={followUpLoading || !followUpQuestion.trim()}
                    className="flex items-center space-x-2"
                  >
                    {followUpLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Ask Follow-up</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}
    </div>
  )
}
