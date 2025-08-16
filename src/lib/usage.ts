import { supabase, supabaseAdmin } from './supabase'
import { getDailyLimit } from './plans'
import { normalizePlan, getDailyQuota } from './plan'
import { handleDatabaseError } from './errors'
import { PLAN_LIMITS, type ToolId } from './constants'

function getPlanInfoByName(planName: string) {
  const normalized = planName.toLowerCase()
  const legacyMap: Record<string, keyof typeof PLAN_LIMITS> = {
    business: 'pro',
    plus: 'pro' as keyof typeof PLAN_LIMITS // tolerate legacy value though plus no longer defined
  } as const
  const key = (legacyMap[normalized] || normalized) as keyof typeof PLAN_LIMITS
  return PLAN_LIMITS[key] || PLAN_LIMITS.free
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
    // Get user's current plan
    const { data: subscription, error: subError } = await supabase
      .from('subscription')
      .select('plan_name')
      .eq('user_id', userId)
      .single()

    if (subError) {
      console.error('Error fetching subscription:', subError)
      // Fallback to free plan if subscription not found
      const planName = 'Free'
      const dailyLimit = getDailyLimit(planName)
      const planInfo = PLAN_LIMITS.free
      return {
        canUse: true,
        currentUsage: 0,
        dailyLimit,
        planName,
        remainingUses: dailyLimit === Infinity ? Infinity : dailyLimit,
        toolsAccess: planInfo.toolsAccess,
        allowedTools: [...planInfo.allowedTools]
      }
    }

    const planName = subscription?.plan_name || 'Free'
    // Legacy daily limit (UI) & canonical claim quota (PLANS) kept in sync; prefer PLANS for enforcement.
    const dailyLimit = getDailyQuota(normalizePlan(planName))
    // Get plan info for tool access
    const planInfo = getPlanInfoByName(planName)

    // Get today's usage
    const today = new Date().toISOString().split('T')[0]
    const { data: usage, error: usageError } = await supabase
      .from('usage')
      .select('count')
      .eq('user_id', userId)
      .eq('date', today)
      .single()

    // If no usage record exists, create one
    if (usageError && usageError.code === 'PGRST116') {
      try {
        await supabaseAdmin
          .from('usage')
          .insert({
            user_id: userId,
            date: today,
            count: 0,
            plan_tier: planName
          })
      } catch (insertError) {
        console.error('Error creating usage record:', insertError)
      }
    }

    const currentUsage = usage?.count || 0
    const remainingUses = dailyLimit === Infinity ? Infinity : Math.max(0, dailyLimit - currentUsage)
    const canUse = dailyLimit === Infinity || currentUsage < dailyLimit

    return {
      canUse,
      currentUsage,
      dailyLimit,
      planName,
      remainingUses,
      toolsAccess: planInfo.toolsAccess,
      allowedTools: [...planInfo.allowedTools]
    }
  } catch (error) {
    console.error('Error checking usage limit:', error)
    throw handleDatabaseError(error)
  }
}

export async function checkToolAccess(userId: string, toolId: ToolId): Promise<ToolAccessResult> {
  try {
    // Get user's current plan
    const { data: subscription } = await supabase
      .from('subscription')
      .select('plan_name')
      .eq('user_id', userId)
      .single()

  const planName = subscription?.plan_name || 'Free'
  const planInfo = getPlanInfoByName(planName)

    const canAccess = (planInfo.allowedTools as readonly ToolId[]).includes(toolId)

    return {
      canAccess,
      planName,
      allowedTools: [...planInfo.allowedTools],
      toolsAccess: planInfo.toolsAccess
    }
  } catch (error) {
    console.error('Error checking tool access:', error)
    // Default to free plan access on error
    return {
      canAccess: (PLAN_LIMITS.free.allowedTools as readonly ToolId[]).includes(toolId),
      planName: 'Free',
      allowedTools: [...PLAN_LIMITS.free.allowedTools],
      toolsAccess: PLAN_LIMITS.free.toolsAccess
    }
  }
}

export async function incrementUsage(userId: string): Promise<void> {
  try {
    const today = new Date().toISOString().split('T')[0]
    
    // Get current subscription to update plan_tier
    const { data: subscription } = await supabase
      .from('subscription')
      .select('plan_name')
      .eq('user_id', userId)
      .single()

    const planTier = subscription?.plan_name || 'Free'

    // Try to increment existing usage record
    const { data: existingUsage } = await supabase
      .from('usage')
      .select('count')
      .eq('user_id', userId)
      .eq('date', today)
      .single()

    if (existingUsage) {
      // Update existing record
      const { error: updateError } = await supabase
        .from('usage')
        .update({ 
          count: existingUsage.count + 1,
          plan_tier: planTier
        })
        .eq('user_id', userId)
        .eq('date', today)

      if (updateError) {
        console.error('Error updating usage:', updateError)
        throw new Error('Failed to update usage')
      }
    } else {
      // Create new record for today
      const { error: insertError } = await supabase
        .from('usage')
        .insert({
          user_id: userId,
          date: today,
          count: 1,
          plan_tier: planTier
        })

      if (insertError) {
        console.error('Error inserting usage:', insertError)
        throw new Error('Failed to insert usage')
      }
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
