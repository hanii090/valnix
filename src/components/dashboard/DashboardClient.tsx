'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { UsageTracker } from '@/components/dashboard/UsageTracker'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Brain, 
  FileText, 
  TrendingUp, 
  Users, 
  BarChart3, 
  Lightbulb, 
  Sparkles,
  Clock,
  Activity,
  ArrowRight,
  Star,
  Zap
} from 'lucide-react'
import Link from 'next/link'
import { useGSAPAnimation } from '@/lib/gsap/animations'

interface RecentAnalysis {
  id: string
  toolName: string
  createdAt: string
  title: string
}

interface AnalyticsData {
  totalAnalyses: number
  weeklyActivity: Array<{ date: string; count: number }>
  toolStats: Record<string, number>
  favoriteTool: string | null
  recentAnalyses: RecentAnalysis[]
  usageEvents: number
}

const tools = [
  {
    id: 'competitor-analysis',
    name: 'Competitor Analysis',
    description: 'Research competitors and identify market opportunities with AI-powered insights',
    icon: BarChart3,
    href: '/tools/competitor-analysis',
    color: 'from-blue-500 to-cyan-500',
    popular: true
  },
  {
    id: 'idea-refiner',
    name: 'Idea Refiner',
    description: 'Refine and improve your business concept with expert guidance',
    icon: Lightbulb,
    href: '/tools/idea-refiner',
    color: 'from-yellow-500 to-orange-500',
    popular: false
  },
  {
    id: 'pitch-generator',
    name: 'Pitch Generator',
    description: 'Create compelling investor pitches that secure funding',
    icon: FileText,
    href: '/tools/pitch-generator',
    color: 'from-green-500 to-emerald-500',
    popular: true
  },
  {
    id: 'pitch-deck-builder',
    name: 'Pitch Deck Builder',
    description: 'Build comprehensive pitch decks slide by slide',
    icon: FileText,
    href: '/tools/pitch-deck-builder',
    color: 'from-purple-500 to-pink-500',
    popular: false
  },
  {
    id: 'market-validation',
    name: 'Market Validation',
    description: 'Validate your business idea with detailed market research',
    icon: TrendingUp,
    href: '/tools/market-validation',
    color: 'from-indigo-500 to-blue-500',
    popular: true
  },
  {
    id: 'plan-comparator',
    name: 'Plan Comparator',
    description: 'Compare different business strategies and approaches',
    icon: Users,
    href: '/tools/plan-comparator',
    color: 'from-pink-500 to-rose-500',
    popular: false
  }
]

export function DashboardClient() {
  const { user } = useUser()
  const [recentAnalyses, setRecentAnalyses] = useState<RecentAnalysis[]>([])
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { staggerAnimation } = useGSAPAnimation()

  useEffect(() => {
    // Animate cards on mount
    staggerAnimation('.tool-card', 0.6, 0.1, 'slideUp')
    staggerAnimation('.stat-card', 0.6, 0.15, 'fadeIn')
    
    // Fetch analytics data
    fetchAnalyticsData()
  }, [staggerAnimation])

  const fetchAnalyticsData = async () => {
    try {
      const response = await fetch('/api/analytics')
      if (response.ok) {
        const data = await response.json()
        setAnalyticsData(data.data)
        setRecentAnalyses(data.data.recentAnalyses)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpgradeClick = () => {
    window.location.href = '/billing'
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      {/* Header Section */}
      <div className="mb-12">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-brand to-brand-light rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              {getGreeting()}, {user?.firstName || 'there'}!
            </h1>
            <p className="text-muted-foreground text-lg">
              Ready to accelerate your business journey with AI?
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="stat-card p-6 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Analyses</p>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                  {analyticsData?.totalAnalyses || 0}
                </p>
              </div>
              <Activity className="w-8 h-8 text-blue-500" />
            </div>
          </Card>

          <Card className="stat-card p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">This Week</p>
                <p className="text-3xl font-bold text-green-700 dark:text-green-300">
                  {analyticsData?.weeklyActivity?.reduce((sum, day) => sum + day.count, 0) || 0}
                </p>
              </div>
              <Clock className="w-8 h-8 text-green-500" />
            </div>
          </Card>

          <Card className="stat-card p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200 dark:border-purple-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Favorite Tool</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-300">
                  {analyticsData?.favoriteTool ? 
                    tools.find(t => t.id === analyticsData.favoriteTool)?.name?.split(' ')[0] || 'Unknown'
                    : 'Get Started!'
                  }
                </p>
              </div>
              <Star className="w-8 h-8 text-purple-500" />
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* AI Business Tools */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">AI Business Tools</h2>
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Zap className="w-3 h-3" />
                <span>6 Tools Available</span>
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tools.map((tool) => {
                const IconComponent = tool.icon
                return (
                  <Card 
                    key={tool.id} 
                    className="tool-card group relative overflow-hidden hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-background to-muted/30"
                  >
                    {tool.popular && (
                      <div className="absolute top-4 right-4">
                        <Badge variant="default" className="bg-brand text-white">
                          Popular
                        </Badge>
                      </div>
                    )}
                    
                    <div className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${tool.color} shadow-lg`}>
                          <IconComponent className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg mb-2 group-hover:text-brand transition-colors">
                            {tool.name}
                          </h3>
                          <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                            {tool.description}
                          </p>
                          <Link href={tool.href}>
                            <Button 
                              size="sm" 
                              className="group-hover:shadow-lg transition-all duration-300"
                            >
                              Start Analysis
                              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Getting Started Tips */}
          <Card className="p-6 bg-gradient-to-br from-brand/5 to-brand-light/5 border-brand/20">
            <h3 className="font-bold text-lg mb-4 flex items-center">
              <Brain className="w-5 h-5 mr-2 text-brand" />
              Pro Tips for Success
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-brand rounded-full mt-2 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    <strong>Start with Market Validation</strong> to understand your target audience before diving deep
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-brand rounded-full mt-2 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    <strong>Use Competitor Analysis</strong> to identify market gaps and opportunities
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-brand rounded-full mt-2 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    <strong>Generate Multiple Pitches</strong> to find the most compelling approach
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-brand rounded-full mt-2 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    <strong>Export to PDF</strong> to share professional reports with stakeholders
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Usage Tracker */}
          <UsageTracker onUpgradeClick={handleUpgradeClick} />

          {/* Recent Activity */}
          <Card className="p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Recent Activity
            </h3>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : recentAnalyses.length > 0 ? (
              <div className="space-y-3">
                {recentAnalyses.slice(0, 5).map((analysis) => (
                  <div key={analysis.id} className="text-sm">
                    <p className="font-medium">{analysis.toolName}</p>
                    <p className="text-muted-foreground">
                      {new Date(analysis.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground text-sm">
                  No analyses yet. Start your first project above!
                </p>
              </div>
            )}
          </Card>

          {/* Quick Actions */}
          <Card className="p-6">
            <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link href="/plan-gallery">
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Browse Gallery
                </Button>
              </Link>
              <Link href="/billing">
                <Button variant="outline" className="w-full justify-start">
                  <Zap className="w-4 h-4 mr-2" />
                  Upgrade Plan
                </Button>
              </Link>
              <Link href="/account">
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Account Settings
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
