/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AI_TOOLS } from '@/lib/openrouter'
import { TOOLS, type ToolId } from '@/lib/constants'
import { getTemplatesForTool, type ToolTemplate } from '@/lib/tool-templates'
import { useAutoSave } from '@/lib/hooks/useAutoSave'
import { exportToWord, downloadWordFile } from '@/lib/word-export'
import { 
  Sparkles, 
  Brain, 
  Clock, 
  Zap,
  AlertCircle,
  CheckCircle,
  Loader2,
  Save,
  File,
  History,
  Info,
  Star,
  Globe,
  FileText,
  Users,
  BarChart3,
  TrendingUp,
  Target,
  Lightbulb,
  Eye,
  MessageSquare,
  Copy,
  Download,
  FileDown,
  Share,
  ChevronRight,
  Database,
  Send,
  RefreshCw,
  X
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface AIToolInterfaceProps {
  toolName: string
  onResult?: (result: any) => void
}

interface GenerationStage {
  id: string
  title: string
  description: string
  completed: boolean
  active: boolean
  icon: React.ElementType
}

const getToolGenerationStages = (toolName: string): GenerationStage[] => {
  const baseStages = [
    { id: 'analyze', title: 'Analyzing Input', description: 'Processing your business idea', completed: false, active: false, icon: Brain },
    { id: 'research', title: 'Market Research', description: 'Gathering market insights', completed: false, active: false, icon: Globe },
    { id: 'generate', title: 'Generating Insights', description: 'Creating strategic recommendations', completed: false, active: false, icon: Sparkles },
    { id: 'format', title: 'Formatting Results', description: 'Structuring your analysis', completed: false, active: false, icon: FileText }
  ]

  // Tool-specific stages
  const toolSpecificStages: Record<string, GenerationStage[]> = {
    'competitor-analysis': [
      { id: 'competitors', title: 'Finding Competitors', description: 'Identifying direct and indirect competitors', completed: false, active: false, icon: Users },
      { id: 'analysis', title: 'Deep Analysis', description: 'Analyzing strengths, weaknesses, and strategies', completed: false, active: false, icon: BarChart3 },
      ...baseStages.slice(2)
    ],
    'market-validation': [
      { id: 'market', title: 'Market Analysis', description: 'Evaluating market size and opportunity', completed: false, active: false, icon: TrendingUp },
      { id: 'validation', title: 'Validation Framework', description: 'Creating validation strategies', completed: false, active: false, icon: Target },
      ...baseStages.slice(2)
    ],
    'pitch-generator': [
      { id: 'story', title: 'Crafting Narrative', description: 'Building compelling story structure', completed: false, active: false, icon: FileText },
      { id: 'persuasion', title: 'Persuasion Points', description: 'Identifying key persuasion elements', completed: false, active: false, icon: Lightbulb },
      ...baseStages.slice(2)
    ]
  }

  return toolSpecificStages[toolName] || baseStages
}

export function AIToolInterface({ toolName, onResult }: AIToolInterfaceProps) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [followUpQuestion, setFollowUpQuestion] = useState('')
  const [followUpLoading, setFollowUpLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [generationStages, setGenerationStages] = useState<GenerationStage[]>([])
  const [currentStageIndex, setCurrentStageIndex] = useState(-1)
  const [analysisQuality, setAnalysisQuality] = useState<'quick' | 'standard' | 'comprehensive'>('standard')
  const [savedInputs, setSavedInputs] = useState<string[]>([])
  const [showTemplates, setShowTemplates] = useState(false)
  const [showAutoSaveDialog, setShowAutoSaveDialog] = useState(false)
  const [toolAccess, setToolAccess] = useState<{ canAccess: boolean; planName: string; allowedTools: ToolId[] } | null>(null)
  const [usageInfo, setUsageInfo] = useState<{ canUse: boolean; remainingUses: number; dailyLimit: number } | null>(null)

  const tool = AI_TOOLS[toolName]
  const templates = getTemplatesForTool(toolName)
  
  // Auto-save functionality
  const autoSaveKey = `${toolName}-input`
  const { loadFromStorage, clearAutoSave, hasAutoSavedData } = useAutoSave({
    key: autoSaveKey,
    data: input,
    delay: 3000,
    enabled: input.length > 50 // Only auto-save if input is substantial
  })
  const toolInfo = TOOLS.find(t => t.id === toolName)

  useEffect(() => {
    // Load access control data
    const checkAccess = async () => {
      try {
        // Make sure toolName is valid before making API calls
        if (!toolName) {
          console.error('No tool name provided for access check')
          setError('Invalid tool configuration')
          return
        }
        
        // Check if tool exists in the constants
        const isValidTool = TOOLS.some(t => t.id === toolName)
        if (!isValidTool) {
          console.error(`Invalid tool name: ${toolName}`)
          setError(`Invalid tool: ${toolName}`)
          return
        }
        
        const [accessResponse, usageResponse] = await Promise.all([
          fetch('/api/usage/check-tool-access', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ toolId: toolName })
          }),
          fetch('/api/usage/check')
        ])
        
        if (accessResponse.ok) {
          const accessData = await accessResponse.json()
          if (accessData.error) {
            console.error('Tool access error:', accessData.error)
            setError(accessData.error)
          } else {
            setToolAccess(accessData)
          }
        } else {
          const errorData = await accessResponse.json()
          console.error('Tool access check failed:', errorData)
          setError(errorData.error || 'Failed to check tool access')
        }
        
        if (usageResponse.ok) {
          const usageData = await usageResponse.json()
          setUsageInfo(usageData)
        } else {
          const errorData = await usageResponse.json()
          console.error('Usage check failed:', errorData)
        }
      } catch (error) {
        console.error('Error checking access:', error)
        setError('Failed to verify tool access')
      }
    }
    
    checkAccess()

    // Initialize generation stages for this tool
    setGenerationStages(getToolGenerationStages(toolName))
    
    // Load saved inputs from localStorage
    const saved = localStorage.getItem(`valnix-saved-inputs-${toolName}`)
    if (saved) {
      try {
        setSavedInputs(JSON.parse(saved))
      } catch {
        setSavedInputs([])
      }
    }

    // Check for auto-saved data
    const autoSavedData = loadFromStorage()
    if (autoSavedData && autoSavedData.isRecent && !input) {
      setShowAutoSaveDialog(true)
    }
  }, [toolName, loadFromStorage, input])

  // Simulate progressive loading stages
  useEffect(() => {
    if (!loading) {
      setCurrentStageIndex(-1)
      setGenerationStages(prev => prev.map(stage => ({ ...stage, completed: false, active: false })))
      return
    }

    const stages = getToolGenerationStages(toolName)
    let stageIndex = 0

    const progressInterval = setInterval(() => {
      if (stageIndex < stages.length) {
        setCurrentStageIndex(stageIndex)
        setGenerationStages(prev => prev.map((stage, index) => ({
          ...stage,
          active: index === stageIndex,
          completed: index < stageIndex
        })))
        
        stageIndex++
      } else {
        clearInterval(progressInterval)
      }
    }, 3000) // Each stage takes ~3 seconds

    return () => clearInterval(progressInterval)
  }, [loading, toolName])

  if (!toolName) {
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Missing Tool Parameter</h3>
        <p className="text-muted-foreground">No tool name was provided.</p>
      </Card>
    )
  }
  
  if (!tool) {
    console.error(`Tool configuration not found for: ${toolName}`)
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Tool Configuration Not Found</h3>
        <p className="text-muted-foreground">The configuration for tool &quot;{toolName}&quot; could not be found.</p>
      </Card>
    )
  }
  
  if (!toolInfo) {
    console.error(`Tool info not found for: ${toolName}`)
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Tool Information Not Found</h3>
        <p className="text-muted-foreground">The information for tool &quot;{toolName}&quot; could not be found.</p>
      </Card>
    )
  }

  const saveCurrentInput = () => {
    if (!input.trim()) return
    
    const newSavedInputs = [input, ...savedInputs.filter(saved => saved !== input)].slice(0, 5)
    setSavedInputs(newSavedInputs)
    localStorage.setItem(`valnix-saved-inputs-${toolName}`, JSON.stringify(newSavedInputs))
  }

  const loadSavedInput = (savedInput: string) => {
    setInput(savedInput)
  }

  const loadTemplate = (template: ToolTemplate) => {
    setInput(template.content)
    setShowTemplates(false)
  }

  const handleAutoSaveRestore = () => {
    const autoSavedData = loadFromStorage()
    if (autoSavedData) {
      setInput(autoSavedData.content)
    }
    setShowAutoSaveDialog(false)
  }

  const handleAutoSaveDiscard = () => {
    clearAutoSave()
    setShowAutoSaveDialog(false)
  }

  const clearSavedInputs = () => {
    setSavedInputs([])
    localStorage.removeItem(`valnix-saved-inputs-${toolName}`)
  }

  const getQualityDescription = (quality: typeof analysisQuality) => {
    switch (quality) {
      case 'quick': return 'Fast analysis with key insights (30-45 seconds)'
      case 'standard': return 'Balanced analysis with detailed insights (60-90 seconds)'
      case 'comprehensive': return 'Deep analysis with extensive research (2-3 minutes)'
    }
  }

  const handleGenerate = async () => {
    if (!input.trim()) return

    setLoading(true)
    setError(null)
    saveCurrentInput()

    try {
      if (!toolName || !AI_TOOLS[toolName]) {
        throw new Error(`Invalid tool configuration for: ${toolName}`)
      }

      console.log('Generating analysis for tool:', toolName)
      
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName,
          userInput: input,
          quality: analysisQuality
        })
      })

      const data = await response.json()
      console.log('API response status:', response.status)
      
      if (!response.ok) {
        if (response.status === 429) {
          setError('Usage limit exceeded. Please upgrade your plan to continue.')
        } else if (response.status === 401 || response.status === 403) {
          setError('Authentication error. Please sign in again.')
        } else if (response.status === 400) {
          setError(data.error || 'Invalid input. Please check your input and try again.')
        } else {
          console.error('API error:', data)
          setError(data.error || `Failed to generate analysis (${response.status})`)
        }
        return
      }
      
      // Check for different response formats to ensure backward compatibility
      let content = data.content || data.markdown_output || (data.data && data.data.content);
      
      if (!content && typeof data === 'string') {
        // Handle case where the response might be a string directly
        content = data;
      }
      
      if (!content) {
        console.error('Invalid response format:', data)
        setError('Invalid response format. Please try again or contact support.')
        return
      }

      // Complete all stages when done
      setGenerationStages(prev => prev.map(stage => ({ ...stage, completed: true, active: false })))
      setCurrentStageIndex(-1)
      
      const resultObject = {
        markdown: content,
        metadata: data.metadata || {
          title: `${tool.name} Analysis`,
          analysisId: data.analysisId || `${Date.now()}`,
          quality: analysisQuality
        }
      };
      
      setResult(resultObject)
      onResult?.(resultObject)
    } catch (error) {
      console.error('Generate error:', error)
      setError(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`)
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
        setResult((prev: any) => ({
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

  const handleExportWord = async () => {
    if (!result?.markdown) return

    try {
      const blob = await exportToWord({
        title: `${tool.name} Analysis`,
        content: result.markdown,
        author: 'Valnix AI',
        subject: `${tool.name} Business Analysis`
      })
      
      downloadWordFile(blob, `${tool.name}_${new Date().toISOString().split('T')[0]}`)
    } catch (error) {
      console.error('Word export error:', error)
      setError('Failed to export Word document')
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
      {/* Enhanced Tool Header */}
      <div className="">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-brand to-brand-light rounded-2xl flex items-center justify-center text-3xl shadow-lg">
            {toolInfo.icon}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              {tool.name}
            </h1>
            <p className="text-muted-foreground text-lg mt-1">
              {toolInfo.description}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Sparkles className="w-3 h-3" />
              <span>AI-Powered</span>
            </Badge>
            <Badge variant="outline" className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>2-3 min</span>
            </Badge>
          </div>
        </div>
        
        {/* Access Control & Usage Information */}
        {(toolAccess || usageInfo) && (
          <div className="mb-6 space-y-2">
            {toolAccess && !toolAccess.canAccess && (
              <Card className="p-4 border-orange-200 bg-orange-50 dark:bg-orange-900/10">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-orange-800 dark:text-orange-200">
                      Upgrade Required
                    </h3>
                    <p className="text-sm text-orange-600 dark:text-orange-300 mt-1">
                      This tool requires a paid plan. You currently have access to: {toolAccess.allowedTools.join(', ')}.
                    </p>
                    <Button size="sm" className="mt-3" asChild>
                      <a href="/pricing">Upgrade Plan</a>
                    </Button>
                  </div>
                </div>
              </Card>
            )}
            
            {usageInfo && (
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-2 text-sm">
                  <Zap className="w-4 h-4 text-brand" />
                  <span>Daily Usage: {usageInfo.dailyLimit - usageInfo.remainingUses} / {usageInfo.dailyLimit}</span>
                </div>
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-brand h-2 rounded-full transition-all"
                    style={{ 
                      width: `${Math.min(100, ((usageInfo.dailyLimit - usageInfo.remainingUses) / usageInfo.dailyLimit) * 100)}%` 
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Enhanced Input Section - No animation to avoid input interference */}
      <Card className="p-8 bg-gradient-to-br from-background to-muted/10 border-2 border-dashed border-muted-foreground/20 hover:border-brand/50 transition-all duration-300 shadow-lg">
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Brain className="w-6 h-6 text-brand" />
              <h2 className="text-xl font-semibold">Describe Your Business Idea</h2>
            </div>
            
            {/* Quality Selector */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Quality:</span>
              <div className="flex rounded-lg border p-1">
                {(['quick', 'standard', 'comprehensive'] as const).map((quality) => (
                  <button
                    key={quality}
                    onClick={() => setAnalysisQuality(quality)}
                    className={`px-3 py-1 text-xs rounded capitalize transition-colors ${
                      analysisQuality === quality
                        ? 'bg-brand text-white'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {quality}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Analysis Quality Info */}
          <div className="bg-muted/30 rounded-lg p-3">
            <div className="flex items-center space-x-2 text-sm">
              <Info className="w-4 h-4 text-brand" />
              <span className="text-muted-foreground">
                {getQualityDescription(analysisQuality)}
              </span>
            </div>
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
            <div className="absolute bottom-3 right-3 text-xs text-muted-foreground flex items-center space-x-2">
              <span>{input.length} characters</span>
              {input.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={saveCurrentInput}
                  className="h-6 px-2 text-xs"
                >
                  <Save className="w-3 h-3 mr-1" />
                  Save
                </Button>
              )}
            </div>
          </div>

          {/* Template and Auto-save Row */}
          <div className="flex items-center justify-between">
            {/* Templates Button */}
            {templates.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTemplates(true)}
                className="flex items-center space-x-2"
              >
                <File className="w-4 h-4" />
                <span>Use Template</span>
                <Badge variant="secondary" className="ml-1">{templates.length}</Badge>
              </Button>
            )}
            
            {/* Auto-save indicator */}
            {hasAutoSavedData() && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAutoSaveDialog(true)}
                className="flex items-center space-x-2 text-muted-foreground"
              >
                <Clock className="w-4 h-4" />
                <span>Auto-saved content available</span>
              </Button>
            )}
          </div>

          {/* Saved Inputs */}
          {savedInputs.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium flex items-center">
                  <History className="w-4 h-4 mr-2" />
                  Recent Inputs
                </h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearSavedInputs}
                  className="text-xs text-muted-foreground"
                >
                  Clear All
                </Button>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {savedInputs.slice(0, 3).map((savedInput, index) => (
                  <button
                    key={index}
                    onClick={() => loadSavedInput(savedInput)}
                    className="text-left p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors text-sm border border-transparent hover:border-brand/20"
                  >
                    <p className="truncate">{savedInput.substring(0, 100)}...</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Saved recently • Click to use
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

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
            disabled={loading || !input.trim() || (toolAccess ? !toolAccess.canAccess : false) || (usageInfo ? !usageInfo.canUse : false)}
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                Generating Your Analysis...
              </>
            ) : (toolAccess && !toolAccess.canAccess) ? (
              <>
                <AlertCircle className="w-5 h-5 mr-3" />
                Upgrade Required
              </>
            ) : (usageInfo && !usageInfo.canUse) ? (
              <>
                <AlertCircle className="w-5 h-5 mr-3" />
                Daily Limit Reached
              </>
            ) : (
              <>
                <Zap className="w-5 h-5 mr-3" />
                Generate {tool.name}
              </>
            )}
          </Button>

          {/* Enhanced Loading with Stages */}
          {loading && (
            <div className="bg-gradient-to-r from-muted/30 to-muted/10 rounded-xl p-6 border border-muted/20">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-3 h-3 bg-brand rounded-full animate-pulse" />
                <p className="text-base font-medium">AI is working on your analysis...</p>
              </div>
              
              {/* Progress Stages */}
              <div className="space-y-3">
                {generationStages.map((stage) => {
                  const IconComponent = stage.icon
                  return (
                    <div key={stage.id} className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                        stage.completed 
                          ? 'bg-green-500 text-white' 
                          : stage.active 
                            ? 'bg-brand text-white animate-pulse' 
                            : 'bg-muted text-muted-foreground'
                      }`}>
                        {stage.completed ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <IconComponent className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm font-medium transition-colors ${
                          stage.completed || stage.active ? 'text-foreground' : 'text-muted-foreground'
                        }`}>
                          {stage.title}
                        </p>
                        <p className="text-xs text-muted-foreground">{stage.description}</p>
                      </div>
                      {stage.active && (
                        <Loader2 className="w-4 h-4 animate-spin text-brand" />
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-4">
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-brand to-brand-light h-2 rounded-full transition-all duration-500" 
                    style={{ 
                      width: `${Math.max(10, ((currentStageIndex + 1) / generationStages.length) * 100)}%` 
                    }} 
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  This usually takes {getQualityDescription(analysisQuality).match(/\(([^)]+)\)/)?.[1] || '60-90 seconds'}
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Enhanced Results Section */}
      {result && (
        <Card className="p-8 shadow-xl border-0 bg-gradient-to-br from-background to-muted/5">
          <Tabs defaultValue="result" className="w-full">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <h3 className="text-xl font-semibold">Analysis Complete</h3>
                <Badge variant="outline" className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>Just now</span>
                </Badge>
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <Star className="w-3 h-3" />
                  <span>AI-Generated</span>
                </Badge>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <TabsList className="grid grid-cols-2 w-fit">
                  <TabsTrigger value="result" className="flex items-center space-x-2">
                    <Eye className="w-4 h-4" />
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
                    <Download className="w-4 h-4" />
                    <span>PDF</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportWord}
                    className="flex items-center space-x-2"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>Word</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (navigator.share && result?.markdown) {
                        navigator.share({
                          title: `${tool.name} Analysis`,
                          text: result.markdown,
                        })
                      }
                    }}
                    className="flex items-center space-x-2"
                  >
                    <Share className="w-4 h-4" />
                    <span>Share</span>
                  </Button>
                </div>
              </div>
            </div>

            <TabsContent value="result" className="space-y-6">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-2xl font-bold mb-4 text-foreground flex items-center">
                        <Target className="w-6 h-6 mr-3 text-brand" />
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-xl font-semibold mb-3 text-foreground border-l-4 border-brand pl-4 bg-brand/5 py-2 rounded-r">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-lg font-medium mb-2 text-foreground flex items-center">
                        <ChevronRight className="w-4 h-4 mr-2 text-brand" />
                        {children}
                      </h3>
                    ),
                    p: ({ children }) => (
                      <p className="mb-4 text-muted-foreground leading-relaxed">{children}</p>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-4 space-y-2">{children}</ul>
                    ),
                    li: ({ children }) => (
                      <li className="text-muted-foreground flex items-start">
                        <span className="w-2 h-2 bg-brand rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span>{children}</span>
                      </li>
                    ),
                    table: ({ children }) => (
                      <div className="overflow-x-auto my-6">
                        <table className="w-full border-collapse border border-muted-foreground/20 rounded-lg shadow-sm">
                          {children}
                        </table>
                      </div>
                    ),
                    th: ({ children }) => (
                      <th className="border border-muted-foreground/20 p-4 bg-brand/10 font-semibold text-left text-foreground">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-muted-foreground/20 p-4 text-muted-foreground">
                        {children}
                      </td>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-brand pl-4 italic bg-brand/5 py-2 my-4 rounded-r">
                        {children}
                      </blockquote>
                    ),
                    code: ({ children }) => (
                      <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                        {children}
                      </code>
                    ),
                  }}
                >
                  {result.markdown}
                </ReactMarkdown>
              </div>

              {/* Analysis Metadata */}
              {result.metadata && (
                <div className="mt-8 p-6 bg-muted/30 rounded-xl border border-muted/30">
                  <h4 className="font-semibold mb-4 flex items-center">
                    <Database className="w-5 h-5 mr-2" />
                    Analysis Details
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Tool Used</p>
                      <p className="font-medium">{tool.name}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Quality Level</p>
                      <p className="font-medium capitalize">{analysisQuality}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Generated</p>
                      <p className="font-medium">Just now</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Words</p>
                      <p className="font-medium">{result.markdown?.split(' ').length || 0}</p>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="follow-up" className="space-y-6">
              <div className="bg-gradient-to-r from-muted/30 to-muted/10 rounded-xl p-6 border border-muted/20">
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

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      Follow-up questions help refine and expand your analysis
                    </p>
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

                {/* Suggested Follow-up Questions */}
                <div className="mt-6 pt-6 border-t border-muted/30">
                  <h5 className="font-medium mb-3 text-sm text-muted-foreground">Suggested Questions:</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {[
                      "What are the biggest risks for this business?",
                      "How can I differentiate from competitors?", 
                      "What metrics should I track for success?",
                      "What's the best go-to-market strategy?"
                    ].map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => setFollowUpQuestion(suggestion)}
                        className="text-left p-3 bg-background/50 rounded-lg hover:bg-background transition-colors text-sm border border-muted/20 hover:border-brand/20"
                        disabled={followUpLoading}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}

      {/* Template Selection Dialog */}
      <Dialog open={showTemplates} onOpenChange={setShowTemplates}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <File className="w-5 h-5" />
              <span>Choose a Template</span>
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {templates.map((template) => (
              <Card key={template.id} className="p-4 hover:shadow-md transition-all cursor-pointer border-2 hover:border-brand/50">
                <div onClick={() => loadTemplate(template)}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-base">{template.title}</h3>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {template.category}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {template.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground line-clamp-3">
                      {template.content.substring(0, 150)}...
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Auto-Save Recovery Dialog */}
      <Dialog open={showAutoSaveDialog} onOpenChange={setShowAutoSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <RefreshCw className="w-5 h-5" />
              <span>Restore Auto-Saved Content?</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              We found some auto-saved content from your previous session. Would you like to restore it?
            </p>
            <div className="bg-muted/30 rounded-lg p-4">
              <p className="text-sm font-medium mb-2">Preview:</p>
              <p className="text-sm text-muted-foreground line-clamp-3">
                {loadFromStorage()?.content?.substring(0, 200)}...
              </p>
            </div>
            <div className="flex space-x-3">
              <Button onClick={handleAutoSaveRestore} className="flex-1">
                <RefreshCw className="w-4 h-4 mr-2" />
                Restore Content
              </Button>
              <Button variant="outline" onClick={handleAutoSaveDiscard} className="flex-1">
                <X className="w-4 h-4 mr-2" />
                Start Fresh
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
