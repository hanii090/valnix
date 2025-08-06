'use client'

import { useEffect } from 'react'
import { AIToolInterface } from '@/components/tools/AIToolInterface'
import { UsageTracker } from '@/components/dashboard/UsageTracker'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TOOLS } from '@/lib/constants'
import { useGSAPAnimation } from '@/lib/gsap/animations'
import { 
  ArrowLeft, 
  Sparkles, 
  TrendingUp, 
  Users, 
  Lightbulb,
  BookOpen,
  Clock
} from 'lucide-react'
import Link from 'next/link'

interface ToolPageClientProps {
  toolName: string
}

export function ToolPageClient({ toolName }: ToolPageClientProps) {
  const { fadeIn, staggerAnimation } = useGSAPAnimation()
  const tool = TOOLS.find(t => t.id === toolName)

  useEffect(() => {
    // Animate page elements
    fadeIn(undefined, 0.8, 0.1)
    staggerAnimation('.sidebar-item', 0.5, 0.1, 'slideUp')
  }, [fadeIn, staggerAnimation])

  const handleUpgradeClick = () => {
    window.location.href = '/billing'
  }

  const tips = [
    {
      icon: Lightbulb,
      title: 'Be Specific',
      description: 'The more details you provide, the better insights you\'ll receive'
    },
    {
      icon: TrendingUp,
      title: 'Market Focus',
      description: 'Include information about your target market and competition'
    },
    {
      icon: Users,
      title: 'Customer Problems',
      description: 'Describe the specific problems your customers face'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        {/* Breadcrumb Navigation */}
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <AIToolInterface 
              toolName={toolName}
              onResult={(result) => {
                console.log('Analysis completed:', result)
              }}
            />
          </div>
          
          {/* Enhanced Sidebar */}
          <div className="space-y-6">
            {/* Usage Tracker */}
            <div className="sidebar-item">
              <UsageTracker onUpgradeClick={handleUpgradeClick} />
            </div>

            {/* Tool Tips */}
            <Card className="sidebar-item p-6 bg-gradient-to-br from-brand/5 to-brand-light/5 border-brand/20">
              <h3 className="font-semibold text-lg mb-4 flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-brand" />
                Pro Tips
              </h3>
              <div className="space-y-4">
                {tips.map((tip, index) => {
                  const IconComponent = tip.icon
                  return (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-brand/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <IconComponent className="w-4 h-4 text-brand" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{tip.title}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{tip.description}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>

            {/* Recent Activity */}
            <Card className="sidebar-item p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Recent Activity
              </h3>
              <div className="text-center py-6">
                <div className="w-12 h-12 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  No recent activity yet
                </p>
                <p className="text-xs text-muted-foreground">
                  Your analysis history will appear here
                </p>
              </div>
            </Card>

            {/* Tool Categories */}
            <Card className="sidebar-item p-6">
              <h3 className="font-semibold text-lg mb-4">More Tools</h3>
              <div className="space-y-3">
                {TOOLS.filter(t => t.id !== toolName).slice(0, 3).map((otherTool) => (
                  <Link key={otherTool.id} href={`/tools/${otherTool.id}`}>
                    <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group">
                      <div className="text-lg">{otherTool.icon}</div>
                      <div className="flex-1">
                        <p className="text-sm font-medium group-hover:text-brand transition-colors">
                          {otherTool.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {otherTool.shortDescription}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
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
