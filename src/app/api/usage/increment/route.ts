import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { getRemainingGenerations } from '@/lib/planUsage'
import { supabase } from '@/lib/supabase'

export async function POST() {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const usage = await getRemainingGenerations(user.id)
  if (usage.remaining <= 0) return NextResponse.json({ error: 'Limit reached' }, { status: 429 })
  const today = new Date().toISOString().split('T')[0]
  const { data } = await supabase.from('usage').select('count').eq('user_id', user.id).eq('date', today).single()
  if (data) await supabase.from('usage').update({ count: data.count + 1, plan_tier: usage.plan }).eq('user_id', user.id).eq('date', today)
  else await supabase.from('usage').insert({ user_id: user.id, date: today, count: 1, plan_tier: usage.plan })
  return NextResponse.json({ success: true })
}
