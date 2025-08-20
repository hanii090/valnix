import Stripe from 'stripe'
import { getSupabaseAdmin } from '@/lib/supabase'

/**
 * Syncs Stripe subscription to the local DB subscription table.
 * Updates plan_name, stripe_subscription_id, and stripe_customer_id.
 */
export async function updateSubscriptionFromStripe(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.user_id
  if (!userId) return

  // Map Stripe price ID to internal plan (case-insensitive, fallback to Free)
  const priceId = subscription.items.data[0]?.price.id
  let planName: string = 'Free'
  if (priceId) {
    const priceMap: Record<string, string> = {
      [process.env.STRIPE_PRICE_PRO!]: 'Pro',
      [process.env.STRIPE_PRICE_PLUS!]: 'Plus',
      [process.env.STRIPE_PRICE_BUSINESS!]: 'Business',
      [process.env.STRIPE_PRICE_STARTER!]: 'Starter',
    }
    planName = priceMap[priceId] || 'Free'
  }

  // If subscription is canceled or incomplete, downgrade to Free
  if (
    subscription.status === 'canceled' ||
    subscription.status === 'incomplete' ||
    subscription.status === 'incomplete_expired' ||
    subscription.status === 'unpaid' ||
    subscription.cancel_at_period_end
  ) {
    planName = 'Free'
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
    // Log error for observability
    console.error('Failed to sync Stripe subscription for user', userId, error)
  }
}
