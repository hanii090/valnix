'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Sparkles, Brain, Zap, Target, TrendingUp } from 'lucide-react'

interface LoadingStepsProps {
  toolName: string
  isVisible: boolean
}

const loadingSteps = [
  {
    icon: Brain,
    title: 'Analyzing your business idea',
    description: 'Processing your inputs and understanding the context',
    duration: 2000
  },
  {
    icon: TrendingUp,
    title: 'Researching market data',
    description: 'Gathering relevant market insights and trends',
    duration: 3000
  },
  {
    icon: Target,
    title: 'Generating strategic insights',
    description: 'Creating personalized recommendations',
    duration: 4000
  },
  {
    icon: Sparkles,
    title: 'Finalizing your analysis',
    description: 'Formatting and structuring your results',
    duration: 1000
  }
]

export function LoadingSteps({ toolName, isVisible }: LoadingStepsProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!isVisible) {
      setCurrentStep(0)
      setProgress(0)
      return
    }

    const totalDuration = loadingSteps.reduce((sum, step) => sum + step.duration, 0)
    let elapsed = 0

    const interval = setInterval(() => {
      elapsed += 100
      const newProgress = Math.min((elapsed / totalDuration) * 100, 95) // Stop at 95% to wait for actual completion
      setProgress(newProgress)

      // Update current step based on elapsed time
      let stepTime = 0
      for (let i = 0; i < loadingSteps.length; i++) {
        stepTime += loadingSteps[i].duration
        if (elapsed < stepTime) {
          setCurrentStep(i)
          break
        }
      }
    }, 100)

    return () => clearInterval(interval)
  }, [isVisible])

  if (!isVisible) return null

  return (
    <Card className="p-8 bg-gradient-to-br from-brand/5 to-brand-light/5 border-brand/20">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-brand to-brand-light rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Zap className="w-8 h-8 text-white animate-pulse" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Generating Your {toolName}</h3>
        <p className="text-muted-foreground">Our AI is crafting a personalized analysis for you</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="space-y-4">
          {loadingSteps.map((step, index) => {
            const IconComponent = step.icon
            const isActive = index === currentStep
            const isCompleted = index < currentStep

            return (
              <div
                key={index}
                className={`flex items-start space-x-4 p-4 rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'bg-brand/10 border border-brand/30'
                    : isCompleted
                    ? 'bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800'
                    : 'bg-muted/30 border border-transparent'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? 'bg-brand text-white'
                      : isCompleted
                      ? 'bg-green-500 text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {isCompleted ? (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  ) : (
                    <IconComponent className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
                  )}
                </div>
                <div className="flex-1">
                  <h4
                    className={`font-medium transition-colors duration-300 ${
                      isActive
                        ? 'text-brand'
                        : isCompleted
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {step.title}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            This usually takes 30-60 seconds • Powered by advanced AI models
          </p>
        </div>
      </div>
    </Card>
  )
}
