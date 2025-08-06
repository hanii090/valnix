/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AI_TOOLS } from '@/lib/openrouter'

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

  const tool = AI_TOOLS[toolName]

  if (!tool) {
    return <div>Tool not found</div>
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
    } catch (err) {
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
    } catch (err) {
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
    } catch (err) {
      setError('Failed to export PDF')
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">{tool.name}</h2>
            <p className="text-gray-600 text-sm mt-1">
              Enter your business idea or information below to get started.
            </p>
          </div>

          <div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your business idea in detail..."
              className="w-full h-32 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={loading || !input.trim()}
            className="w-full"
          >
            {loading ? 'Generating...' : `Generate ${tool.name}`}
          </Button>
        </div>
      </Card>

      {result && (
        <Card className="p-6">
          <Tabs defaultValue="result" className="w-full">
            <div className="flex justify-between items-center mb-4">
              <TabsList className="grid w-fit grid-cols-2">
                <TabsTrigger value="result">Analysis Result</TabsTrigger>
                <TabsTrigger value="follow-up">Follow-up</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportPDF}
                >
                  Export PDF
                </Button>
              </div>
            </div>

            <TabsContent value="result" className="space-y-4">
              <div 
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ 
                  __html: result.markdown.replace(/\n/g, '<br/>') 
                }}
              />
            </TabsContent>

            <TabsContent value="follow-up" className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Ask a follow-up question:
                  </label>
                  <textarea
                    value={followUpQuestion}
                    onChange={(e) => setFollowUpQuestion(e.target.value)}
                    placeholder="Ask for more details, clarification, or additional analysis..."
                    className="w-full h-24 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={followUpLoading}
                  />
                </div>

                <Button
                  onClick={handleFollowUp}
                  disabled={followUpLoading || !followUpQuestion.trim()}
                  size="sm"
                >
                  {followUpLoading ? 'Generating...' : 'Ask Follow-up'}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}
    </div>
  )
}
