import { supabase } from './supabase'
import { getPlanByName, getDailyLimit, PlanName } from '@/lib/plans'

export async function getPlanForUser(userId: string) {
  const { data } = await supabase.from('subscription').select('plan_name').eq('user_id', userId).single()
  return getPlanByName(data?.plan_name || 'free')
}

export async function getRemainingGenerations(userId: string) {
  const today = new Date().toISOString().split('T')[0]
  const { data: subscription } = await supabase.from('subscription').select('plan_name').eq('user_id', userId).single()
  const tier = (subscription?.plan_name?.toLowerCase() || 'free') as PlanName
  const limit = getDailyLimit(tier)
  const { data: usage } = await supabase.from('usage').select('count').eq('user_id', userId).eq('date', today).single()
  const used = usage?.count || 0
  return { remaining: Math.max(0, limit - used), used, limit, plan: tier }
}
