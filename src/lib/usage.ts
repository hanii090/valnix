import { getSupabaseAdmin } from '@/lib/supabase'
import { normalizePlan } from '@/lib/plan'

/**
 * Returns the number of generations used and the quota for the user for today.
 */
export async function getUsageForUser(userId: string, planName?: string) {
  const { data, error } = await getSupabaseAdmin()
    .from('usage')
    .select('count, plan_tier')
    .eq('user_id', userId)
    .eq('date', new Date().toISOString().slice(0, 10))
    .single()

  if (error && error.code !== 'PGRST116') throw error
  const plan = normalizePlan(planName || data?.plan_tier)
  const count = data?.count || 0
  return { count, plan }
}

/**
 * Increments the usage count for the user for today.
 */
export async function incrementUsageForUser(userId: string, planName?: string) {
  const today = new Date().toISOString().slice(0, 10)
  const { error } = await getSupabaseAdmin()
    .from('usage')
    .upsert({
      user_id: userId,
      date: today,
      plan_tier: normalizePlan(planName),
      count: 1
    }, { onConflict: 'user_id,date', ignoreDuplicates: false })
  if (error) throw error
}
