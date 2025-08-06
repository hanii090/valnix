'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Target,
  FileText,
  Users,
  Lightbulb,
  BarChart3,
  TrendingUp,
  X
} from 'lucide-react'

interface OnboardingStep {
  id: string
  title: string
  description: string
  icon: React.ElementType
  content: React.ReactNode
  cta?: string
}

interface GuidedOnboardingProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
  userType?: 'entrepreneur' | 'consultant' | 'student' | 'investor'
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Valnix AI',
    description: 'Your AI-powered business planning assistant',
    icon: Sparkles,
    content: (
      <div className="text-center space-y-4">
        <div className="w-20 h-20 bg-gradient-to-br from-brand to-brand-light rounded-full flex items-center justify-center mx-auto mb-6">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-xl font-semibold">Transform Your Business Ideas Into Reality</h3>
        <p className="text-muted-foreground">
          Valnix AI helps entrepreneurs, consultants, and business professionals create comprehensive 
          business plans, analyze markets, and develop winning strategies using advanced AI technology.
        </p>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-brand">50K+</div>
            <div className="text-sm text-muted-foreground">Business Plans</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-brand">85%</div>
            <div className="text-sm text-muted-foreground">Success Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-brand">6</div>
            <div className="text-sm text-muted-foreground">AI Tools</div>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'tools-overview',
    title: 'Powerful AI Tools',
    description: 'Discover our suite of business planning tools',
    icon: Target,
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground mb-6">
          Each tool is designed to tackle specific aspects of business planning with AI-powered insights.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: BarChart3, name: 'Competitor Analysis', desc: 'Analyze your competitive landscape' },
            { icon: Lightbulb, name: 'Idea Refiner', desc: 'Refine and improve your concepts' },
            { icon: FileText, name: 'Pitch Generator', desc: 'Create compelling investor pitches' },
            { icon: TrendingUp, name: 'Market Validation', desc: 'Validate your market opportunity' }
          ].map((tool, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-muted/30 rounded-lg">
              <div className="w-8 h-8 bg-brand/20 rounded-lg flex items-center justify-center">
                <tool.icon className="w-4 h-4 text-brand" />
              </div>
              <div>
                <div className="font-medium text-sm">{tool.name}</div>
                <div className="text-xs text-muted-foreground">{tool.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  },
  {
    id: 'how-it-works',
    title: 'How It Works',
    description: 'Simple 3-step process to get insights',
    icon: Users,
    content: (
      <div className="space-y-6">
        <div className="flex items-start space-x-4">
          <div className="w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center text-sm font-semibold">
            1
          </div>
          <div>
            <h4 className="font-medium">Describe Your Business</h4>
            <p className="text-sm text-muted-foreground">
              Tell us about your business idea, target market, and goals. The more detail you provide, 
              the better insights you&apos;ll receive.
            </p>
          </div>
        </div>
        <div className="flex items-start space-x-4">
          <div className="w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center text-sm font-semibold">
            2
          </div>
          <div>
            <h4 className="font-medium">AI Analysis</h4>
            <p className="text-sm text-muted-foreground">
              Our AI analyzes your input using market data, industry trends, and proven business 
              frameworks to generate insights.
            </p>
          </div>
        </div>
        <div className="flex items-start space-x-4">
          <div className="w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center text-sm font-semibold">
            3
          </div>
          <div>
            <h4 className="font-medium">Get Results</h4>
            <p className="text-sm text-muted-foreground">
              Receive comprehensive analysis, actionable recommendations, and professionally 
              formatted documents you can share.
            </p>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'tips',
    title: 'Pro Tips for Success',
    description: 'Get the most out of Valnix AI',
    icon: CheckCircle,
    content: (
      <div className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <div className="font-medium text-sm">Be Specific</div>
              <div className="text-xs text-muted-foreground">
                Include details about your target market, pricing, and unique value proposition
              </div>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <div className="font-medium text-sm">Use Real Examples</div>
              <div className="text-xs text-muted-foreground">
                Mention competitors, similar companies, or market examples when relevant
              </div>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <div className="font-medium text-sm">Try Different Quality Levels</div>
              <div className="text-xs text-muted-foreground">
                Use &apos;Quick&apos; for rapid insights, &apos;Comprehensive&apos; for detailed analysis
              </div>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <div className="font-medium text-sm">Ask Follow-up Questions</div>
              <div className="text-xs text-muted-foreground">
                Dive deeper with follow-up questions to refine your analysis
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'ready',
    title: 'Ready to Get Started?',
    description: 'Choose your first tool and begin building',
    icon: Sparkles,
    cta: 'Start Building',
    content: (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-gradient-to-br from-brand to-brand-light rounded-full flex items-center justify-center mx-auto">
          <Target className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-lg font-semibold">You&apos;re All Set!</h3>
        <p className="text-muted-foreground">
          Start with any tool that matches your current needs. You can always come back 
          and try others as your business evolves.
        </p>
        <div className="bg-brand/5 border border-brand/20 rounded-lg p-4 mt-6">
          <div className="text-sm font-medium text-brand mb-2">💡 Recommended First Step</div>
          <div className="text-sm text-muted-foreground">
            Try the <strong>Idea Refiner</strong> to clarify your business concept, 
            then move to <strong>Competitor Analysis</strong> to understand your market.
          </div>
        </div>
      </div>
    )
  }
]

export function GuidedOnboarding({ isOpen, onClose, onComplete }: GuidedOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<string[]>([])

  const currentStepData = onboardingSteps[currentStep]
  const isLastStep = currentStep === onboardingSteps.length - 1
  const isFirstStep = currentStep === 0

  useEffect(() => {
    if (isOpen) {
      // Clean up any old auto-saves when onboarding starts
      if (typeof window !== 'undefined') {
        import('@/lib/hooks/useAutoSave').then(({ cleanupOldAutoSaves }) => {
          cleanupOldAutoSaves()
        })
      }
    }
  }, [isOpen])

  const handleNext = () => {
    if (currentStepData && !completedSteps.includes(currentStepData.id)) {
      setCompletedSteps(prev => [...prev, currentStepData.id])
    }

    if (isLastStep) {
      handleComplete()
    } else {
      setCurrentStep(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const handleComplete = () => {
    // Mark onboarding as completed in localStorage
    localStorage.setItem('valnix-onboarding-completed', 'true')
    localStorage.setItem('valnix-onboarding-completed-at', new Date().toISOString())
    
    onComplete()
    onClose()
  }

  const handleSkip = () => {
    localStorage.setItem('valnix-onboarding-skipped', 'true')
    onClose()
  }

  if (!isOpen) return null

  const IconComponent = currentStepData.icon

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="relative">
          <button
            onClick={handleSkip}
            className="absolute right-0 top-0 p-1 hover:bg-muted rounded-full transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-brand/20 rounded-lg flex items-center justify-center">
              <IconComponent className="w-5 h-5 text-brand" />
            </div>
            <div>
              <DialogTitle className="text-left">{currentStepData.title}</DialogTitle>
              <p className="text-sm text-muted-foreground">{currentStepData.description}</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Step {currentStep + 1} of {onboardingSteps.length}</span>
              <span>{Math.round(((currentStep + 1) / onboardingSteps.length) * 100)}% Complete</span>
            </div>
            <Progress 
              value={((currentStep + 1) / onboardingSteps.length) * 100} 
              className="h-2"
            />
          </div>
        </DialogHeader>

        <div className="py-6">
          {currentStepData.content}
        </div>

        <div className="flex justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={isFirstStep}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>

          <div className="flex space-x-2">
            <Button
              variant="ghost"
              onClick={handleSkip}
              className="text-muted-foreground"
            >
              Skip Tour
            </Button>
            <Button
              onClick={handleNext}
              className="flex items-center space-x-2 bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand"
            >
              <span>{isLastStep ? (currentStepData.cta || 'Complete') : 'Next'}</span>
              {!isLastStep && <ArrowRight className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Hook to check if onboarding should be shown
export function useOnboarding() {
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(false)

  useEffect(() => {
    const completed = localStorage.getItem('valnix-onboarding-completed')
    const skipped = localStorage.getItem('valnix-onboarding-skipped')
    
    if (!completed && !skipped) {
      setShouldShowOnboarding(true)
    }
  }, [])

  const resetOnboarding = () => {
    localStorage.removeItem('valnix-onboarding-completed')
    localStorage.removeItem('valnix-onboarding-skipped')
    localStorage.removeItem('valnix-onboarding-completed-at')
    setShouldShowOnboarding(true)
  }

  return {
    shouldShowOnboarding,
    setShouldShowOnboarding,
    resetOnboarding
  }
}
