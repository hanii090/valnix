'use client'

import { useEffect, useState } from 'react'
import { AIToolInterface } from '@/components/tools/AIToolInterface'
import { UsageTracker } from '@/components/dashboard/UsageTracker'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { TOOLS } from '@/lib/constants'
import { getTemplatesForTool } from '@/lib/tool-templates'
import { useSearchAndFilter } from '@/lib/hooks/useSearchAndFilter'
import { 
  ArrowLeft, 
  Sparkles, 
  TrendingUp, 
  Users, 
  Lightbulb,
  BookOpen,
  Clock,
  Target,
  Zap,
  Star,
  Activity,
  FileText,
  BarChart3,
  Globe,
  ChevronRight,
  Brain,
  History,
  Search,
  File,
  X,
  AlertCircle,
} from 'lucide-react'
import Link from 'next/link'

interface ToolPageClientProps {
  toolName: string
}

interface ToolTip {
  icon: React.ElementType
  title: string
  description: string
  category: 'input' | 'analysis' | 'results'
}

const getToolSpecificTips = (toolName: string): ToolTip[] => {
  const baseTips: ToolTip[] = [
    {
      icon: Lightbulb,
      title: 'Be Specific',
      description: 'The more details you provide, the better insights you\'ll receive',
      category: 'input'
    },
    {
      icon: TrendingUp,
      title: 'Market Focus',
      description: 'Include information about your target market and competition',
      category: 'input'
    },
    {
      icon: Users,
      title: 'Customer Problems',
      description: 'Describe the specific problems your customers face',
      category: 'input'
    }
  ]

  const toolSpecificTips: Record<string, ToolTip[]> = {
    'competitor-analysis': [
      {
        icon: Users,
        title: 'Name Competitors',
        description: 'Mention specific competitors if you know them',
        category: 'input'
      },
      {
        icon: Target,
        title: 'Market Position',
        description: 'Describe where you fit in the competitive landscape',
        category: 'analysis'
      },
      {
        icon: BarChart3,
        title: 'Differentiation',
        description: 'Focus on what makes you unique from competitors',
        category: 'results'
      }
    ],
    'market-validation': [
      {
        icon: Globe,
        title: 'Target Market',
        description: 'Define your specific target audience and market size',
        category: 'input'
      },
      {
        icon: Activity,
        title: 'Market Trends',
        description: 'Consider current market trends and timing',
        category: 'analysis'
      },
      {
        icon: TrendingUp,
        title: 'Validation Methods',
        description: 'Use the suggested validation approaches',
        category: 'results'
      }
    ],
    'pitch-generator': [
      {
        icon: FileText,
        title: 'Story Arc',
        description: 'Think about the problem-solution narrative',
        category: 'input'
      },
      {
        icon: Star,
        title: 'Value Proposition',
        description: 'Clearly articulate your unique value',
        category: 'analysis'
      },
      {
        icon: Zap,
        title: 'Call to Action',
        description: 'End with a clear ask or next step',
        category: 'results'
      }
    ]
  }

  return toolSpecificTips[toolName] || baseTips
}

export function ToolPageClient({ toolName }: ToolPageClientProps) {
  const [recentAnalyses, setRecentAnalyses] = useState<Array<{id: string, title: string, date: string}>>([])
  const [showTemplates, setShowTemplates] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Validate toolName
  const validTools = [
    'competitor-analysis',
    'idea-refiner', 
    'pitch-generator',
    'pitch-deck-builder',
    'market-validation',
    'plan-comparator'
  ]
  
  useEffect(() => {
    if (!validTools.includes(toolName)) {
      console.error(`Invalid tool name: ${toolName}`)
      setError(`The tool "${toolName}" does not exist`)
    } else {
      setError(null)
    }
  }, [toolName])
  
  const tool = TOOLS.find(t => t.id === toolName)
  const toolTips = getToolSpecificTips(toolName)
  const templates = getTemplatesForTool(toolName)
  
  // Search and filter for templates
  const {
    filteredItems: filteredTemplates,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    categories,
    clearFilters,
    hasActiveFilters
  } = useSearchAndFilter({
    items: templates,
    searchFields: ['title', 'description', 'content'],
    defaultCategory: 'all'
  })

  useEffect(() => {
    // Load recent analyses from localStorage
    const savedAnalyses = localStorage.getItem(`valnix-recent-${toolName}`)
    if (savedAnalyses) {
      try {
        setRecentAnalyses(JSON.parse(savedAnalyses))
      } catch {
        setRecentAnalyses([])
      }
    }
  }, [toolName])

  const handleUpgradeClick = () => {
    window.location.href = '/billing'
  }

  const handleAnalysisComplete = (result: { metadata?: { analysisId?: string; title?: string } }) => {
    // Save to recent analyses
    const newAnalysis = {
      id: result.metadata?.analysisId || Date.now().toString(),
      title: result.metadata?.title || `${tool?.name} Analysis`,
      date: new Date().toLocaleDateString()
    }
    
    const updatedAnalyses = [newAnalysis, ...recentAnalyses.slice(0, 4)]
    setRecentAnalyses(updatedAnalyses)
    localStorage.setItem(`valnix-recent-${toolName}`, JSON.stringify(updatedAnalyses))
  }

  const getToolIcon = () => {
    const iconMap: Record<string, React.ElementType> = {
      'competitor-analysis': BarChart3,
      'market-validation': TrendingUp,
      'pitch-generator': FileText,
      'pitch-deck-builder': FileText,
      'idea-refiner': Lightbulb,
      'plan-comparator': Users
    }
    return iconMap[toolName] || Brain
  }

  const getToolColor = () => {
    const colorMap: Record<string, string> = {
      'competitor-analysis': 'from-blue-500 to-cyan-500',
      'market-validation': 'from-green-500 to-emerald-500',
      'pitch-generator': 'from-purple-500 to-pink-500',
      'pitch-deck-builder': 'from-indigo-500 to-blue-500',
      'idea-refiner': 'from-yellow-500 to-orange-500',
      'plan-comparator': 'from-pink-500 to-rose-500'
    }
    return colorMap[toolName] || 'from-brand to-brand-light'
  }

  const ToolIcon = getToolIcon()

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <Link href="/dashboard">
            <Button variant="ghost" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Button>
          </Link>
          
          <div className="rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-4">Tool Not Found</h2>
            <p className="text-lg text-muted-foreground mb-6">{error}</p>
            <Button asChild>
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }
  
  if (!tool) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <Link href="/dashboard">
            <Button variant="ghost" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Button>
          </Link>
          
          <div className="rounded-xl bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 p-8 text-center">
            <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-4">Tool Configuration Missing</h2>
            <p className="text-lg text-muted-foreground mb-6">The configuration for this tool could not be found.</p>
            <Button asChild>
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        {/* Enhanced Breadcrumb Navigation */}
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Button>
          </Link>
          
          {/* Tool Status Banner */}
          <Card className="p-4 bg-gradient-to-r from-muted/30 to-muted/10 border border-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 bg-gradient-to-br ${getToolColor()} rounded-lg flex items-center justify-center`}>
                  <ToolIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-lg">{tool?.name}</h2>
                  <p className="text-sm text-muted-foreground">AI-powered business analysis tool</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <Activity className="w-3 h-3" />
                  <span>Active</span>
                </Badge>
                <Badge variant="outline" className="flex items-center space-x-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Enhanced</span>
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <AIToolInterface 
              toolName={toolName}
              onResult={handleAnalysisComplete}
            />
          </div>
          
          {/* Enhanced Sidebar */}
          <div className="space-y-6">
            {/* Usage Tracker */}
            <div className="">
              <UsageTracker onUpgradeClick={handleUpgradeClick} />
            </div>

            {/* Enhanced Tool Tips */}
            <Card className="p-6 bg-gradient-to-br from-brand/5 to-brand-light/5 border-brand/20">
              <h3 className="font-semibold text-lg mb-4 flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-brand" />
                Expert Tips
              </h3>
              <div className="space-y-4">
                {toolTips.map((tip, index) => {
                  const IconComponent = tip.icon
                  const categoryColors = {
                    input: 'text-blue-600 bg-blue-100',
                    analysis: 'text-green-600 bg-green-100', 
                    results: 'text-purple-600 bg-purple-100'
                  }
                  return (
                    <div key={index} className="space-y-2">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-brand/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <IconComponent className="w-4 h-4 text-brand" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="font-medium text-sm">{tip.title}</p>
                            <Badge 
                              variant="secondary" 
                              className={`text-xs px-2 py-0.5 ${categoryColors[tip.category]}`}
                            >
                              {tip.category}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{tip.description}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>

            {/* Enhanced Recent Activity */}
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Recent Activity
              </h3>
              {recentAnalyses.length > 0 ? (
                <div className="space-y-3">
                  {recentAnalyses.map((analysis) => (
                    <div key={analysis.id} className="flex items-start space-x-3 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className={`w-8 h-8 bg-gradient-to-br ${getToolColor()} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <ToolIcon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{analysis.title}</p>
                        <p className="text-xs text-muted-foreground">{analysis.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <History className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    No recent activity yet
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Your analysis history will appear here
                  </p>
                </div>
              )}
            </Card>

            {/* Template Browser */}
            {templates.length > 0 && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg flex items-center">
                    <File className="w-5 h-5 mr-2" />
                    Templates
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowTemplates(!showTemplates)}
                    className="h-8 px-2"
                  >
                    {showTemplates ? (
                      <X className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                
                {showTemplates && (
                  <div className="space-y-4">
                    {/* Search and Filter */}
                    <div className="space-y-3">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                        <Input
                          placeholder="Search templates..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 h-9"
                        />
                      </div>
                      
                      {categories.length > 2 && (
                        <div className="flex flex-wrap gap-1">
                          {categories.map(category => (
                            <Button
                              key={category}
                              variant={selectedCategory === category ? "default" : "outline"}
                              size="sm"
                              onClick={() => setSelectedCategory(category || 'all')}
                              className="h-7 px-2 text-xs capitalize"
                            >
                              {category}
                            </Button>
                          ))}
                        </div>
                      )}
                      
                      {hasActiveFilters && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearFilters}
                          className="h-7 px-2 text-xs"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Clear filters
                        </Button>
                      )}
                    </div>
                    
                    {/* Template List */}
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {filteredTemplates.map((template) => (
                        <Dialog key={template.id}>
                          <DialogTrigger asChild>
                            <Card className="p-3 hover:bg-muted/50 transition-colors cursor-pointer">
                              <div className="space-y-2">
                                <div className="flex items-start justify-between">
                                  <h4 className="font-medium text-sm">{template.title}</h4>
                                  <Badge variant="secondary" className="text-xs">
                                    {template.category}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {template.description}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {template.tags?.slice(0, 2).map(tag => (
                                    <Badge key={tag} variant="outline" className="text-xs px-1 py-0">
                                      {tag}
                                    </Badge>
                                  ))}
                                  {template.tags && template.tags.length > 2 && (
                                    <span className="text-xs text-muted-foreground">
                                      +{template.tags.length - 2} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Card>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>{template.title}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <p className="text-muted-foreground">{template.description}</p>
                              <div className="flex flex-wrap gap-1">
                                {template.tags?.map(tag => (
                                  <Badge key={tag} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                              <div className="bg-muted/30 rounded-lg p-4 max-h-64 overflow-y-auto">
                                <pre className="text-sm whitespace-pre-wrap">{template.content}</pre>
                              </div>
                              <Button
                                onClick={async (event) => {
                                  try {
                                    // Copy template content to clipboard
                                    await navigator.clipboard.writeText(template.content || '')
                                    // Show success feedback
                                    const button = event.currentTarget as HTMLButtonElement
                                    const originalText = button.textContent
                                    button.textContent = 'Copied!'
                                    button.className = button.className.replace('bg-primary', 'bg-green-600')
                                    setTimeout(() => {
                                      button.textContent = originalText
                                      button.className = button.className.replace('bg-green-600', 'bg-primary')
                                    }, 2000)
                                  } catch (err) {
                                    console.error('Failed to copy template:', err)
                                    alert('Failed to copy template. Please try again.')
                                  }
                                }}
                                className="w-full"
                              >
                                Copy Template
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      ))}
                      
                      {filteredTemplates.length === 0 && (
                        <div className="text-center py-4">
                          <p className="text-sm text-muted-foreground">
                            No templates found
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            )}

            {/* Related Tools */}
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center">
                <Zap className="w-5 h-5 mr-2" />
                Related Tools
              </h3>
              <div className="space-y-3">
                {TOOLS.filter(t => t.id !== toolName).slice(0, 3).map((otherTool) => {
                  const getOtherToolIcon = (id: string) => {
                    const iconMap: Record<string, React.ElementType> = {
                      'competitor-analysis': BarChart3,
                      'market-validation': TrendingUp,
                      'pitch-generator': FileText,
                      'pitch-deck-builder': FileText,
                      'idea-refiner': Lightbulb,
                      'plan-comparator': Users
                    }
                    return iconMap[id] || Brain
                  }
                  
                  const OtherToolIcon = getOtherToolIcon(otherTool.id)
                  
                  return (
                    <Link key={otherTool.id} href={`/tools/${otherTool.id}`}>
                      <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group border border-transparent hover:border-brand/20">
                        <div className="w-8 h-8 bg-muted/50 rounded-lg flex items-center justify-center">
                          <OtherToolIcon className="w-4 h-4 text-muted-foreground group-hover:text-brand transition-colors" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium group-hover:text-brand transition-colors">
                            {otherTool.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {otherTool.shortDescription}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-brand transition-colors" />
                      </div>
                    </Link>
                  )
                })}
                <Link href="/dashboard">
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    View All Tools
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
