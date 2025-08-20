import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { getSupabasePublic } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser()
    const body = await req.json().catch(() => ({}))
    const { event_type, tool_id, metadata } = body || {}

    if (!event_type) {
      return NextResponse.json({ error: 'event_type required' }, { status: 400 })
    }

  const supabase = getSupabasePublic()
  await supabase.from('analytics_events').insert({
      user_id: user?.id || null,
      event_type,
      tool_name: tool_id || null,
      metadata: metadata || {},
      timestamp: new Date().toISOString()
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Analytics event error', error)
    return NextResponse.json({ error: 'Failed to record event' }, { status: 500 })
  }
}
