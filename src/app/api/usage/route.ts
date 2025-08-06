import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { getUsageStats, getUserUsageHistory } from '@/lib/usage'
import { supabase } from '@/lib/supabase'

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
    const type = searchParams.get('type') || 'stats'

    if (type === 'history') {
      const days = parseInt(searchParams.get('days') || '30')
      const history = await getUserUsageHistory(user.id, days)
      
      return NextResponse.json({ history })
    }

    if (type === 'stats') {
      const stats = await getUsageStats(user.id)
      
      // Also get subscription details
      const { data: subscription } = await supabase
        .from('subscription')
        .select('plan_name, renew_at')
        .eq('user_id', user.id)
        .single()

      return NextResponse.json({
        stats,
        subscription: subscription || { plan_name: 'Free', renew_at: null }
      })
    }

    if (type === 'analyses') {
      const limit = parseInt(searchParams.get('limit') || '10')
      const { data: analyses } = await supabase
        .from('analysis')
        .select('id, tool_name, created_at, inputs')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit)

      return NextResponse.json({ analyses: analyses || [] })
    }

    return NextResponse.json(
      { error: 'Invalid type parameter' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Usage API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
