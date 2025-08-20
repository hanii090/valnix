import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { getSupabasePublic } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const timeframe = searchParams.get('timeframe') || '7d' // 7d, 30d, 90d, all

    // Calculate date range
  const supabase = getSupabasePublic()
  let query = supabase
      .from('analysis')
      .select('id, tool_name, created_at, inputs')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    if (timeframe !== 'all') {
      const days = parseInt(timeframe.replace('d', ''))
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)
      query = query.gte('created_at', startDate.toISOString())
    }

    // Fetch recent analyses
    const { data: recentAnalyses, error: analysisError } = await query

    if (analysisError) {
      console.error('Error fetching analyses:', analysisError)
      return NextResponse.json(
        { error: 'Failed to fetch analytics data' },
        { status: 500 }
      )
    }

    // Fetch usage analytics from analytics_events table if it exists
    let usageData = []
    try {
      const { data: events } = await supabase
        .from('analytics_events')
        .select('event_type, tool_name, timestamp, metadata')
        .eq('user_id', user.id)
        .order('timestamp', { ascending: false })
        .limit(50)
      usageData = events || []
    } catch {
      // analytics_events table might not exist yet - fallback gracefully
      console.log('Analytics events table not available, using fallback data')
      usageData = []
    }

    // Calculate tool usage stats
    const toolStats = recentAnalyses?.reduce((acc, analysis) => {
      const tool = analysis.tool_name
      acc[tool] = (acc[tool] || 0) + 1
      return acc
    }, {} as Record<string, number>) || {}

    // Calculate weekly activity
    const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      const dayAnalyses = recentAnalyses?.filter(analysis => 
        new Date(analysis.created_at).toDateString() === date.toDateString()
      ).length || 0
      
      return {
        date: date.toISOString().split('T')[0],
        count: dayAnalyses
      }
    })

    // Get favorite tool
    const favoriteToolEntry = Object.entries(toolStats).sort(([,a], [,b]) => b - a)[0]
    const favoriteTool = favoriteToolEntry ? favoriteToolEntry[0] : null

    return NextResponse.json({
      success: true,
      data: {
        totalAnalyses: recentAnalyses?.length || 0,
        weeklyActivity,
        toolStats,
        favoriteTool,
        recentAnalyses: recentAnalyses?.map(analysis => ({
          id: analysis.id,
          toolName: analysis.tool_name,
          createdAt: analysis.created_at,
          title: analysis.inputs?.userInput?.substring(0, 50) + '...' || 'Untitled Analysis'
        })) || [],
        usageEvents: usageData?.length || 0
      }
    })

  } catch (error) {
    console.error('Analytics fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
