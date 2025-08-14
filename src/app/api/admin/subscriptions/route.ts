import { NextRequest, NextResponse } from 'next/server'
import { requireAdminAPI } from '@/lib/admin'
import { supabase } from '@/lib/supabase'
import { clerkClient } from '@clerk/nextjs/server'

export async function POST(req: NextRequest) {
  const admin = await requireAdminAPI()
  if ('error' in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status })
  }

  try {
    const { targetUserId, planName } = await req.json()
    if (!targetUserId || !planName) {
      return NextResponse.json({ error: 'Missing targetUserId or planName' }, { status: 400 })
    }

    await supabase
      .from('subscription')
      .upsert({ user_id: targetUserId, plan_name: planName, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })

    try {
      const clerk = await clerkClient()
      await clerk.users.updateUser(targetUserId, { publicMetadata: { plan: planName } })
    } catch (e) {
      console.error('Admin Clerk metadata update failed:', e)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Admin subscriptions API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
