'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Sparkles, 
  Brain, 
  CheckCircle,
  Loader2,
  Clock,
  Globe,
  Target,
  Users,
  BarChart3,
  TrendingUp,
  FileText,
  Zap
} from 'lucide-react'

interface LoadingStepsProps {
  toolName: string
  isVisible: boolean
  currentStep?: number
  totalSteps?: number
  stage?: string
}

interface LoadingStep {
  icon: React.ElementType
  title: string
  description: string
  duration: number
  color: string
}

const getToolLoadingSteps = (toolName: string): LoadingStep[] => {
  const baseSteps = [
    {
      icon: Brain,
      title: 'Analyzing your input',
      description: 'Processing and understanding your business idea',
      duration: 2000,
      color: 'text-blue-600'
    },
    {
      icon: Globe,
      title: 'Market research',
      description: 'Gathering relevant market data and insights',
      duration: 3000,
      color: 'text-green-600'
    },
    {
      icon: Sparkles,
      title: 'AI generation',
      description: 'Creating your personalized analysis',
      duration: 4000,
      color: 'text-purple-600'
    },
    {
      icon: Target,
      title: 'Finalizing results',
      description: 'Formatting and structuring your insights',
      duration: 1000,
      color: 'text-orange-600'
    }
  ]

  const toolSpecificSteps: Record<string, LoadingStep[]> = {
    'competitor-analysis': [
      {
        icon: Users,
        title: 'Identifying competitors',
        description: 'Finding direct and indirect competitors',
        duration: 2500,
        color: 'text-blue-600'
      },
      {
        icon: BarChart3,
        title: 'Competitive analysis',
        description: 'Analyzing strengths, weaknesses, and strategies',
        duration: 3500,
        color: 'text-green-600'
      },
      ...baseSteps.slice(2)
    ],
    'market-validation': [
      {
        icon: TrendingUp,
        title: 'Market sizing',
        description: 'Evaluating market size and opportunity',
        duration: 2800,
        color: 'text-blue-600'
      },
      {
        icon: Target,
        title: 'Validation framework',
        description: 'Creating validation strategies and metrics',
        duration: 3200,
        color: 'text-green-600'
      },
      ...baseSteps.slice(2)
    ],
    'pitch-generator': [
      {
        icon: FileText,
        title: 'Story crafting',
        description: 'Building compelling narrative structure',
        duration: 2500,
        color: 'text-blue-600'
      },
      {
        icon: Zap,
        title: 'Persuasion elements',
        description: 'Identifying key persuasion points',
        duration: 3000,
        color: 'text-green-600'
      },
      ...baseSteps.slice(2)
    ]
  }

  return toolSpecificSteps[toolName] || baseSteps
}

const stageToIndex = (toolName: string, stage?: string, stepsCount?: number) => {
  if (!stage) return undefined
  const s = stage.toLowerCase()
  // Generic stage mapping
  const map: Record<string, number> = {
    starting: 0,
    start: 0,
    analyze: 0,
    analyzing: 0,
    'market research': 1,
    research: 1,
    fetching: 1,
    generating: 2,
    writing: 2,
    composing: 2,
    finalizing: 3,
    formatting: 3,
    complete: (stepsCount || 4) - 1,
    completed: (stepsCount || 4) - 1,
  }
  // Tool-specific tweaks if needed (can be expanded)
  if (toolName === 'competitor-analysis') {
    if (s.includes('competitor')) return 0
    if (s.includes('analysis')) return 1
  }
  if (toolName === 'market-validation') {
    if (s.includes('sizing')) return 0
    if (s.includes('validation')) return 1
  }
  if (toolName === 'pitch-generator') {
    if (s.includes('story')) return 0
    if (s.includes('persuasion')) return 1
  }
  return map[s]
}

export function LoadingSteps({ toolName, isVisible, currentStep = 0, totalSteps, stage }: LoadingStepsProps) {
  const [activeStep, setActiveStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  
  const steps = getToolLoadingSteps(toolName)
  const actualTotalSteps = totalSteps || steps.length

  useEffect(() => {
    // Reset state when not visible
    if (!isVisible) {
      setActiveStep(0)
      setProgress(0)
      setCompletedSteps([])
      return
    }

    // 1) Drive from explicit currentStep if provided
    if (currentStep !== undefined && currentStep >= 0) {
      setActiveStep(currentStep)
      setProgress((currentStep / actualTotalSteps) * 100)
      setCompletedSteps(Array.from({ length: currentStep }, (_, i) => i))
      return
    }

    // 2) Drive from stage (from useAIStream) if provided
    const idxFromStage = stageToIndex(toolName, stage, steps.length)
    if (typeof idxFromStage === 'number' && idxFromStage >= 0) {
      setActiveStep(idxFromStage)
      setProgress((Math.min(idxFromStage + 1, actualTotalSteps) / actualTotalSteps) * 100)
      setCompletedSteps(Array.from({ length: Math.max(0, idxFromStage) }, (_, i) => i))
      return
    }

    // Add a small delay before starting animation to prevent immediate errors
    const initialDelay = setTimeout(() => {
      // Simulate step progression with safer implementation
      let stepIndex = 0
      const progressInterval = setInterval(() => {
        // Safety check to ensure component is still mounted
        if (document.body.contains(document.getElementById('loading-steps'))) {
          if (stepIndex < steps.length) {
            setActiveStep(stepIndex)
            setProgress(((stepIndex + 1) / steps.length) * 100)
            
            if (stepIndex > 0) {
              setCompletedSteps(prev => [...prev, stepIndex - 1])
            }
            
            stepIndex++
          } else {
            setCompletedSteps(Array.from({ length: steps.length }, (_, i) => i))
            clearInterval(progressInterval)
          }
        } else {
          // Component unmounted, clear interval
          clearInterval(progressInterval)
        }
      }, 2500) // Each step takes 2.5 seconds

      return () => clearInterval(progressInterval)
    }, 500) // Small delay before starting

    return () => clearTimeout(initialDelay)
  }, [isVisible, currentStep, stage, toolName, actualTotalSteps, steps.length])

  if (!isVisible) return null

  return (
    <Card id="loading-steps" className="p-6 bg-gradient-to-br from-background to-muted/10 border border-muted/30 shadow-lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-brand to-brand-light rounded-xl flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">AI Analysis in Progress</h3>
              <p className="text-sm text-muted-foreground">
                {stage ? (
                  <>Stage: <span className="font-medium text-foreground">{stage}</span></>
                ) : (
                  <>Processing your {toolName.replace('-', ' ')} request</>
                )}
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>~2-3 min</span>
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((step, index) => {
            const IconComponent = step.icon
            const isCompleted = completedSteps.includes(index)
            const isActive = activeStep === index
            
            return (
              <div key={index} className="flex items-start space-x-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 ${
                  isCompleted 
                    ? 'bg-green-500 text-white' 
                    : isActive 
                      ? 'bg-brand text-white animate-pulse' 
                      : 'bg-muted text-muted-foreground'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : isActive ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <IconComponent className="w-5 h-5" />
                  )}
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className={`font-medium transition-colors ${
                      isCompleted || isActive ? 'text-foreground' : 'text-muted-foreground'
                    }`}>
                      {step.title}
                    </h4>
                    {isActive && (
                      <Badge variant="outline">
                        Active
                      </Badge>
                    )}
                    {isCompleted && (
                      <Badge variant="secondary" className="bg-green-100 text-green-700">
                        Done
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Estimated Time */}
        <div className="pt-4 border-t border-muted/30">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center">
              <Sparkles className="w-4 h-4 mr-2" />
              AI is working hard on your analysis
            </span>
            <span className="text-muted-foreground">
              Est. {Math.ceil((steps.reduce((acc, step) => acc + step.duration, 0)) / 1000)}s remaining
            </span>
          </div>
        </div>
      </div>
    </Card>
  )
}
