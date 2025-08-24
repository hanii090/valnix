import Stripe from 'stripe'
import { getSupabaseAdmin } from '@/lib/supabase'
import { type PlanId } from '@/lib/plan'

/**
 * Syncs Stripe subscription to the local DB subscription table.
 * Updates plan_name, stripe_subscription_id, and stripe_customer_id.
 */
export async function updateSubscriptionFromStripe(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.user_id
  if (!userId) {
    console.error('No user_id in subscription metadata:', subscription.id)
    return
  }

  // Map Stripe price ID to internal plan
  const priceId = subscription.items.data[0]?.price.id
  let planName: PlanId = 'free'
  
  if (priceId) {
    const priceMap: Record<string, PlanId> = {
      [process.env.STRIPE_PRICE_STARTER_MONTHLY!]: 'starter',
      [process.env.STRIPE_PRICE_STARTER_YEARLY!]: 'starter',
      [process.env.STRIPE_PRICE_PRO_MONTHLY!]: 'pro',
      [process.env.STRIPE_PRICE_PRO_YEARLY!]: 'pro',
      [process.env.STRIPE_PRICE_BUSINESS_MONTHLY!]: 'business',
      [process.env.STRIPE_PRICE_BUSINESS_YEARLY!]: 'business',
    }
    planName = priceMap[priceId] || 'free'
  }

  // If subscription is canceled or incomplete, downgrade to Free
  if (
    subscription.status === 'canceled' ||
    subscription.status === 'incomplete' ||
    subscription.status === 'incomplete_expired' ||
    subscription.status === 'unpaid' ||
    subscription.cancel_at_period_end
  ) {
    planName = 'free'
  }

  const supabaseAdmin = getSupabaseAdmin()
  const { error } = await supabaseAdmin
    .from('subscription')
    .upsert({
      user_id: userId,
      plan_name: planName,
      stripe_customer_id: subscription.customer,
      stripe_subscription_id: subscription.id,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' })
    
  if (error) {
    console.error('Failed to sync Stripe subscription for user', userId, error)
    throw error
  }

  console.log(`Successfully synced subscription for user ${userId}: ${planName}`)
}
