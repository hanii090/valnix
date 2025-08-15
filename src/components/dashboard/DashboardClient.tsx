'use client'

import { useEffect, useState, useRef } from 'react'
import * as Sentry from '@sentry/nextjs'
import { useUser } from '@clerk/nextjs'
import { UsageTracker } from '@/components/dashboard/UsageTracker'
import { PlanStatusCard } from '@/components/pricing/PlanStatusCard'
import { UsageLimitWarning } from '@/components/pricing/UsageLimitWarning'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TOOLS } from '@/lib/constants'
import { 
  Brain,
  Sparkles,
  Users,
  Clock,
  Activity,
  ArrowRight,
  Star,
  Zap,
  Menu,
  Lock
} from 'lucide-react'
import { useToolHistory } from '@/lib/hooks/useHistory'
import Link from 'next/link'
import gsap from 'gsap'
import { usePlan } from '@/hooks/usePlan'
import { useGSAPAnimation } from '@/lib/gsap/animations'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { QuickAction } from '@/components/ui/QuickAction'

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

// Map TOOLS to include additional dashboard-specific properties
const dashboardTools = TOOLS.map(tool => ({
  ...tool,
  href: `/tools/${tool.id}`,
  color: getDashboardColor(tool.id),
  popular: getPopularStatus(tool.id),
  // Convert icon string to component (simplified for now)
}))

function getDashboardColor(toolId: string): string {
  const colors: Record<string, string> = {
    'competitor-analysis': 'from-blue-500 to-cyan-500',
    'idea-refiner': 'from-yellow-500 to-orange-500', 
    'pitch-generator': 'from-green-500 to-emerald-500',
    'pitch-deck-builder': 'from-purple-500 to-pink-500',
    'market-validation': 'from-indigo-500 to-blue-500',
    'plan-comparator': 'from-pink-500 to-rose-500'
  }
  return colors[toolId] || 'from-gray-500 to-gray-600'
}

function getPopularStatus(toolId: string): boolean {
  const popular = ['competitor-analysis', 'pitch-generator', 'market-validation']
  return popular.includes(toolId)
}

export function DashboardClient() {
  const { user } = useUser()
  const [recentAnalyses, setRecentAnalyses] = useState<RecentAnalysis[]>([])
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const weeklyCount = (analyticsData?.weeklyActivity || []).reduce((sum, d) => sum + d.count, 0)
  // Local history fallback (aggregate across known tool IDs)
  const competitorHistory = useToolHistory('competitor-analysis').items
  const ideaHistory = useToolHistory('idea-refiner').items
  const pitchHistory = useToolHistory('pitch-generator').items
  const marketHistory = useToolHistory('market-validation').items
  const deckHistory = useToolHistory('pitch-deck-builder').items
  const comparatorHistory = useToolHistory('plan-comparator').items

  const localRecent = [
    ...competitorHistory,
    ...(ideaHistory.slice(0,1)),
    ...(pitchHistory.slice(0,1)),
    ...(marketHistory.slice(0,1)),
    ...(deckHistory.slice(0,1)),
    ...(comparatorHistory.slice(0,1))
  ]
  .filter((h) => Boolean(h))
  .sort((a, b) => b.createdAt - a.createdAt)
  .slice(0, 5)
  .map(h => ({ id: h.id, toolName: h.tool.replace('-', ' '), createdAt: new Date(h.createdAt).toISOString(), title: h.title }))

  const { loading: planLoading, isToolAllowed } = usePlan()

  useEffect(() => {
    fetchAnalyticsData()
  }, [])

  const fetchAnalyticsData = async () => {
    try {
      const response = await fetch('/api/analytics')
      if (!response.ok) throw new Error(`Analytics fetch ${response.status}`)
      const data = await response.json()
      setAnalyticsData(data.data)
      setRecentAnalyses(data.data.recentAnalyses)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
      Sentry.captureException(error)
      setAnalyticsData(null)
    } finally {
      setIsLoading(false)
    }
  }

  // plan gating now via context (usePlan)

  const handleUpgradeClick = () => {
    const redirect = '/dashboard'
    window.location.href = `/pricing?upgrade=1&redirect_url=${encodeURIComponent(redirect)}`
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  // Setup GSAP animations
  const { staggerAnimation } = useGSAPAnimation();
  const totalAnalysesRef = useRef<HTMLParagraphElement>(null);
  const weeklyActivityRef = useRef<HTMLParagraphElement>(null);
  
  // Add count-up animation for stats
  useEffect(() => {
    if (analyticsData && totalAnalysesRef.current && weeklyActivityRef.current) {
      // Animate total analyses
      gsap.fromTo(
        totalAnalysesRef.current,
        { innerHTML: '0' },
        {
          innerHTML: analyticsData.totalAnalyses || 0,
          duration: 1.5,
          ease: 'power1.out',
          snap: { innerHTML: 1 }
        }
      );

      // Animate weekly activity
      const weeklyValue = analyticsData.weeklyActivity?.reduce((sum, day) => sum + day.count, 0) || 0;
      gsap.fromTo(
        weeklyActivityRef.current,
        { innerHTML: '0' },
        {
          innerHTML: weeklyValue,
          duration: 1.5,
          ease: 'power1.out',
          snap: { innerHTML: 1 }
        }
      );
      
      // Stagger animate the stat cards
      staggerAnimation('.stat-card', 0.8, 0.15, 'fadeIn');
    }
  }, [analyticsData, staggerAnimation]);

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      {/* Header with Greeting and Plan Status */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            {getGreeting()}, {user?.firstName || 'there'}! 👋
          </h1>
          <p className="text-muted-foreground text-lg">
            What would you like to work on today?
          </p>
        </div>
        
        <div className="flex flex-col justify-center">
          <PlanStatusCard compact={true} />
        </div>
      </div>

      {/* Usage Warning */}
      <div className="mb-6">
        <UsageLimitWarning />
      </div>
      {/* Mobile Quick Actions Drawer Trigger */}
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button size="sm" className="fixed bottom-6 right-6 z-50 shadow-lg">
              <span className="relative inline-flex items-center">
                <Menu className="w-4 h-4 mr-2" />
                Quick Actions
                {weeklyCount > 0 && (
                  <span className="absolute -top-2 -right-3 inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-medium leading-none text-white bg-red-500 rounded-full shadow">
                    {weeklyCount}
                  </span>
                )}
              </span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-[85%] max-w-sm">
            <SheetHeader className="p-6 border-b">
              <SheetTitle>Quick Actions</SheetTitle>
            </SheetHeader>
            <div className="p-4 space-y-3">
              {/* <QuickAction href="/plan-gallery" icon={<Users className="w-4 h-4" />}>Browse Gallery</QuickAction> */}
              <QuickAction href="/pricing?upgrade=1&redirect_url=%2Fdashboard" icon={<Zap className="w-4 h-4" />}>Upgrade Plan</QuickAction>
              <QuickAction href="/account" icon={<Users className="w-4 h-4" />}>Account Settings</QuickAction>
            </div>
          </SheetContent>
        </Sheet>
      </div>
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

        {/* Welcome helper / condensed stats */}
        <Card className="mb-10 border-white/10 bg-white/5 backdrop-blur-lg relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_80%_20%,var(--color-brand)_0%,transparent_60%)]" />
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">Quick Overview</h2>
              <p className="text-sm text-muted-foreground max-w-prose">Jump straight into a tool below or browse recent activity. Your usage summary is always in the sidebar.</p>
            </div>
            {!isLoading && analyticsData && (
              <div className="flex gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand" />
                  <span className="text-muted-foreground">Analyses:</span>
                  <span ref={totalAnalysesRef} className="font-medium">0</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand" />
                  <span className="text-muted-foreground">This week:</span>
                  <span ref={weeklyActivityRef} className="font-medium">0</span>
                </div>
                {analyticsData.favoriteTool && (
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-brand" />
                    <span className="text-muted-foreground">Fav:</span>
                    <span className="font-medium">{dashboardTools.find(t => t.id === analyticsData.favoriteTool)?.name?.split(' ')[0]}</span>
                  </div>
                )}
              </div>
            )}
            {isLoading && (
              <div className="flex gap-4 animate-pulse text-sm text-muted-foreground">
                <div className="h-4 w-16 bg-muted/30 rounded" />
                <div className="h-4 w-20 bg-muted/30 rounded" />
                <div className="h-4 w-14 bg-muted/30 rounded" />
              </div>
            )}
            {!isLoading && !analyticsData && (
              <div className="text-xs text-red-500 font-medium">Analytics temporarily unavailable.</div>
            )}
          </div>
        </Card>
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
                <span>{dashboardTools.length} Tools Available</span>
              </Badge>
            </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dashboardTools.map((tool) => {
                const isAllowed = isToolAllowed(tool.id)
                return (
                  <Card
                    key={tool.id}
                    className={`group relative overflow-hidden hover:shadow-xl transition-all duration-300 border border-white/10 bg-white/5 dark:bg-white/5 backdrop-blur-lg before:absolute before:inset-0 before:rounded-xl before:border before:border-white/5 before:pointer-events-none ${!isAllowed ? 'opacity-60' : ''}`}
                  >
                    {tool.popular && (
                      <div className="absolute top-4 right-4">
            <Badge variant="default" className="bg-gradient-to-r from-brand to-brand-light text-background shadow-md">
                          Popular
                        </Badge>
                      </div>
                    )}
                    {!isAllowed && !planLoading && (
                      <div className="absolute top-4 left-4 z-20">
                        <Badge variant="secondary" className="bg-white/10 backdrop-blur border border-white/20 text-xs flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Locked
                        </Badge>
                      </div>
                    )}
                    {!isAllowed && (
                      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center backdrop-blur-[2px] bg-background/70 p-4 text-center">
                        <Lock className="w-6 h-6 text-brand mb-2" />
                        <p className="text-sm font-medium mb-3">Upgrade to access this tool</p>
                        <Button size="sm" onClick={() => {
                          const redirect = `/tools/${tool.id}`
                          window.location.href = `/pricing?upgrade=1&redirect_url=${encodeURIComponent(redirect)}`
                        }} className="bg-gradient-to-r from-brand to-brand-light text-background hover:from-brand-light hover:to-brand">
                          Upgrade
                        </Button>
                      </div>
                    )}
                    
                    <div className="p-6">
                      <div className="flex items-start space-x-4">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${tool.color} shadow-lg ring-1 ring-white/20`}> 
                          <span className="text-2xl">{tool.icon}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg mb-2 group-hover:text-brand transition-colors">
                            {tool.name}
                          </h3>
                          <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                            {tool.description}
                          </p>
                          {isAllowed ? (
                            <Link href={tool.href}>
                              <Button
                                size="sm"
                                className="group-hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-brand to-brand-light text-background hover:from-brand-light hover:to-brand focus:ring-brand/40"
                              >
                                Start Analysis
                                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                              </Button>
                            </Link>
                          ) : (
                            <Button
                              disabled
                              size="sm"
                              variant="outline"
                              className="border-dashed"
                            >Locked</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Getting Started Tips */}
          <Card className="p-6 border border-white/10 bg-white/5 dark:bg-white/5 backdrop-blur-lg">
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
  <div className="space-y-6 lg:sticky lg:top-24">
          {/* Usage Tracker */}
          <UsageTracker onUpgradeClick={handleUpgradeClick} />

          {/* Recent Activity */}
    <Card className="p-6 border border-white/10 bg-white/5 dark:bg-white/5 backdrop-blur-lg">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Recent Activity
            </h3>
            {isLoading ? (
              <div className="space-y-4">
                {[1,2,3,4].map(i => (
      <div key={i} className="relative overflow-hidden rounded-md border border-white/10 p-3 bg-white/5 animate-pulse">
                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                    <div className="h-3 w-2/3 bg-muted/50 rounded mb-2" />
                    <div className="h-2 w-1/3 bg-muted/40 rounded" />
                  </div>
                ))}
              </div>
            ) : (recentAnalyses.length > 0 ? (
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
            ) : localRecent.length > 0 ? (
              <div className="space-y-3">
                {localRecent.map(item => (
                  <div key={item.id} className="text-sm">
                    <p className="font-medium">{item.toolName}</p>
                    <p className="text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</p>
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
            ))}
          </Card>

          {/* Quick Actions - hide on mobile as drawer is available */}
          <Card className="p-6 hidden lg:block border border-white/10 bg-white/5 dark:bg-white/5 backdrop-blur-lg">
            <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <QuickAction href="/plan-gallery" icon={<Users className="w-4 h-4" />}>Browse Gallery</QuickAction>
              <QuickAction href="/pricing?upgrade=1&redirect_url=%2Fdashboard" icon={<Zap className="w-4 h-4" />}>Upgrade Plan</QuickAction>
              <QuickAction href="/account" icon={<Users className="w-4 h-4" />}>Account Settings</QuickAction>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
