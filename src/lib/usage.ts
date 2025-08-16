import { supabase, supabaseAdmin } from './supabase'
import { normalizePlan, getDailyQuota } from './plan'
import { handleDatabaseError } from './errors'
import { type ToolId, getUiPlan } from './constants'

function getPlanInfoByName(planName: string) {
  return getUiPlan(planName)
}

export interface UsageResult {
  canUse: boolean
  currentUsage: number
  dailyLimit: number
  planName: string
  remainingUses: number
  toolsAccess: number
  allowedTools: ToolId[]
}

export interface ToolAccessResult {
  canAccess: boolean
  planName: string
  allowedTools: ToolId[]
  toolsAccess: number
}

export async function checkUsageLimit(userId: string): Promise<UsageResult> {
  try {
    const { data: subscription, error: subError } = await supabase
      .from('subscription')
      .select('plan_name')
      .eq('user_id', userId)
      .single()

    let planName = subscription?.plan_name || 'Free'
    if (subError) planName = 'Free'

    const dailyLimit = getDailyQuota(normalizePlan(planName))
    const planInfo = getPlanInfoByName(planName)

    const today = new Date().toISOString().split('T')[0]
    const { data: usage, error: usageError } = await supabase
      .from('usage')
      .select('count')
      .eq('user_id', userId)
      .eq('date', today)
      .single()

    if (usageError && usageError.code === 'PGRST116') {
      try {
        await supabaseAdmin.from('usage').insert({ user_id: userId, date: today, count: 0, plan_tier: planName })
      } catch (insertError) {
        console.error('Error creating usage record:', insertError)
      }
    }

    const currentUsage = usage?.count || 0
    const remainingUses = dailyLimit === Infinity ? Infinity : Math.max(0, dailyLimit - currentUsage)
    const canUse = dailyLimit === Infinity || currentUsage < dailyLimit

  return { canUse, currentUsage, dailyLimit, planName, remainingUses, toolsAccess: planInfo.toolsAccess, allowedTools: [...planInfo.allowedTools] as ToolId[] }
  } catch (error) {
    console.error('Error checking usage limit:', error)
    throw handleDatabaseError(error)
  }
}

export async function checkToolAccess(userId: string, toolId: ToolId): Promise<ToolAccessResult> {
  try {
    const { data: subscription } = await supabase
      .from('subscription')
      .select('plan_name')
      .eq('user_id', userId)
      .single()
    const planName = subscription?.plan_name || 'Free'
    const planInfo = getPlanInfoByName(planName)
    const canAccess = (planInfo.allowedTools as readonly ToolId[]).includes(toolId)
  return { canAccess, planName, allowedTools: [...planInfo.allowedTools] as ToolId[], toolsAccess: planInfo.toolsAccess }
  } catch (error) {
    console.error('Error checking tool access:', error)
    const free = getPlanInfoByName('free')
  return { canAccess: (free.allowedTools as readonly ToolId[]).includes(toolId), planName: 'Free', allowedTools: [...free.allowedTools] as ToolId[], toolsAccess: free.toolsAccess }
  }
}

export async function incrementUsage(userId: string): Promise<void> {
  try {
    const today = new Date().toISOString().split('T')[0]
    const { data: subscription } = await supabase
      .from('subscription')
      .select('plan_name')
      .eq('user_id', userId)
      .single()
    const planTier = subscription?.plan_name || 'Free'
    const { data: existingUsage } = await supabase
      .from('usage')
      .select('count')
      .eq('user_id', userId)
      .eq('date', today)
      .single()
    if (existingUsage) {
      const { error: updateError } = await supabase
        .from('usage')
        .update({ count: existingUsage.count + 1, plan_tier: planTier })
        .eq('user_id', userId)
        .eq('date', today)
      if (updateError) throw new Error('Failed to update usage')
    } else {
      const { error: insertError } = await supabase
        .from('usage')
        .insert({ user_id: userId, date: today, count: 1, plan_tier: planTier })
      if (insertError) throw new Error('Failed to insert usage')
    }
  } catch (error) {
    console.error('Error incrementing usage:', error)
    throw error
  }
}

export async function getUserUsageHistory(userId: string, days: number = 30) {
  try {
    const { data, error } = await supabase
      .from('usage')
      .select('date, count, plan_tier')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(days)

    if (error) {
      console.error('Error fetching usage history:', error)
      throw new Error('Failed to fetch usage history')
    }

    return data || []
  } catch (error) {
    console.error('Error getting usage history:', error)
    throw error
  }
}

export async function resetDailyUsage(): Promise<void> {
  try {
    // This function is called by a daily cron job
    const { error } = await supabaseAdmin.rpc('reset_daily_usage')

    if (error) {
      console.error('Error resetting daily usage:', error)
      throw new Error('Failed to reset daily usage')
    }
  } catch (error) {
    console.error('Error in resetDailyUsage:', error)
    throw error
  }
}

export async function getUsageStats(userId: string) {
  try {
    const today = new Date().toISOString().split('T')[0]
    const lastWeek = new Date()
    lastWeek.setDate(lastWeek.getDate() - 7)
    const lastWeekStr = lastWeek.toISOString().split('T')[0]

    // Get today's usage
    const { data: todayUsage } = await supabase
      .from('usage')
      .select('count')
      .eq('user_id', userId)
      .eq('date', today)
      .single()

    // Get last 7 days usage
    const { data: weekUsage } = await supabase
      .from('usage')
      .select('count')
      .eq('user_id', userId)
      .gte('date', lastWeekStr)

    // Get current plan
    const { data: subscription } = await supabase
      .from('subscription')
      .select('plan_name')
      .eq('user_id', userId)
      .single()

  const planName = subscription?.plan_name || 'Free'
  const dailyLimit = getDailyQuota(normalizePlan(planName))
  const todayCount = todayUsage?.count || 0
  const weekTotal = weekUsage?.reduce((sum, day) => sum + day.count, 0) || 0
  // Get plan info for tools access
  const planInfo = getPlanInfoByName(planName)

    return {
      today: todayCount,
      weekTotal,
      dailyLimit,
      planName,
      remainingToday: dailyLimit === Infinity ? Infinity : Math.max(0, dailyLimit - todayCount),
      toolsAccess: planInfo.toolsAccess,
      allowedTools: planInfo.allowedTools
    }
  } catch (error) {
    console.error('Error getting usage stats:', error)
    throw error
  }
}
