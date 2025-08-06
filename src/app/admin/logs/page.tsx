import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Download, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { requireAdmin } from '@/lib/admin'

async function getAnalyticsData() {
  // Get usage data for the last 30 days
  const { data: usageData, error: usageError } = await supabase
    .from('usage')
    .select('date, count, plan_tier')
    .gte('date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
    .order('date', { ascending: false })

  // Get recent analyses
  const { data: analysesData, error: analysesError } = await supabase
    .from('analysis')
    .select('id, tool_name, created_at, user_id')
    .order('created_at', { ascending: false })
    .limit(20)

  if (usageError || analysesError) {
    console.error('Error fetching analytics:', { usageError, analysesError })
    return { usage: [], analyses: [] }
  }

  return {
    usage: usageData || [],
    analyses: analysesData || []
  }
}

async function getUsageStats() {
  const { data: totalUsage } = await supabase
    .from('usage')
    .select('count')

  const { data: toolUsage } = await supabase
    .from('analysis')
    .select('tool_name')

  const totalGenerations = totalUsage?.reduce((sum, day) => sum + day.count, 0) || 0
  
  const toolStats = toolUsage?.reduce((acc, analysis) => {
    acc[analysis.tool_name] = (acc[analysis.tool_name] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  return {
    totalGenerations,
    toolStats,
    totalAnalyses: toolUsage?.length || 0
  }
}

export default async function AdminLogsPage() {
  await requireAdmin()

  const { usage, analyses } = await getAnalyticsData()
  const stats = await getUsageStats()

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <Link href="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft size={16} />
              Back to Admin Dashboard
            </Link>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Analytics & Logs
            </h1>
            <p className="text-muted-foreground">
              Monitor platform usage and performance metrics.
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-2">Total Generations</h3>
              <p className="text-3xl font-bold text-blue-600">{stats.totalGenerations}</p>
              <p className="text-sm text-muted-foreground mt-1">All time</p>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-2">Total Analyses</h3>
              <p className="text-3xl font-bold text-green-600">{stats.totalAnalyses}</p>
              <p className="text-sm text-muted-foreground mt-1">All time</p>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-2">Most Popular Tool</h3>
              <p className="text-xl font-bold text-purple-600">
                {Object.entries(stats.toolStats).sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {Object.entries(stats.toolStats).sort(([,a], [,b]) => b - a)[0]?.[1] || 0} uses
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Tool Usage Breakdown */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Tool Usage Breakdown</h3>
                <Button variant="outline" size="sm">
                  <RefreshCw size={16} className="mr-2" />
                  Refresh
                </Button>
              </div>
              
              <div className="space-y-3">
                {Object.entries(stats.toolStats)
                  .sort(([,a], [,b]) => b - a)
                  .map(([tool, count]) => (
                    <div key={tool} className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">
                        {tool.replace('-', ' ')}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ 
                              width: `${(count / Math.max(...Object.values(stats.toolStats))) * 100}%` 
                            }}
                          ></div>
                        </div>
                        <span className="text-sm text-muted-foreground w-8 text-right">
                          {count}
                        </span>
                      </div>
                    </div>
                  ))}
                
                {Object.keys(stats.toolStats).length === 0 && (
                  <p className="text-muted-foreground text-sm">No tool usage data available.</p>
                )}
              </div>
            </Card>

            {/* Recent Activity */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Recent Activity</h3>
                <Button variant="outline" size="sm">
                  <Download size={16} className="mr-2" />
                  Export
                </Button>
              </div>
              
              <div className="space-y-3">
                {analyses.slice(0, 10).map((analysis) => (
                  <div key={analysis.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">
                        {analysis.tool_name.replace('-', ' ')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        User: {analysis.user_id.slice(0, 8)}...
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="text-xs">
                        {new Date(analysis.created_at).toLocaleDateString()}
                      </Badge>
                      <p className="text-xs text-muted-foreground">
                        {new Date(analysis.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
                
                {analyses.length === 0 && (
                  <p className="text-muted-foreground text-sm">No recent activity.</p>
                )}
              </div>
            </Card>
          </div>

          {/* Daily Usage Chart (Simple) */}
          <Card className="p-6 mt-8">
            <h3 className="text-lg font-semibold mb-4">Daily Usage (Last 30 Days)</h3>
            
            <div className="space-y-2">
              {usage.slice(0, 10).map((day) => (
                <div key={day.date} className="flex items-center justify-between">
                  <span className="text-sm">{new Date(day.date).toLocaleDateString()}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{day.plan_tier}</Badge>
                    <span className="text-sm font-medium">{day.count} generations</span>
                  </div>
                </div>
              ))}
              
              {usage.length === 0 && (
                <p className="text-muted-foreground">No usage data available.</p>
              )}
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}
