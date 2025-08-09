/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { clerkClient } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import Stripe from 'stripe'

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error'
    console.error('Webhook signature verification failed:', errorMessage)
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    )
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session)
        break
        
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice)
        break
        
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice)
        break
        
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription)
        break
        
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription)
        break
        
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Error processing webhook:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  console.log('Processing checkout completed:', session.id)
  
  const subscriptionId = session.subscription as string
  
  if (!subscriptionId) {
    console.log('No subscription found in session')
    return
  }

  // Prefer session metadata if available; otherwise map from price ID
  const subscription = await stripe.subscriptions.retrieve(subscriptionId)
  const sessionPlan = session.metadata?.plan_name
  const priceId = subscription.items.data[0]?.price?.id
  const mappedPlan = priceId ? getPlanNameFromPriceId(priceId) : undefined
  const planName = (sessionPlan || mappedPlan || 'Free') as string
  const userId = session.metadata?.user_id

  if (!userId) {
    console.error('No user ID found in session metadata')
    return
  }

  // Update subscription in database
  const { error } = await supabaseAdmin
    .from('subscription')
    .upsert({
      user_id: userId,
      plan_name: planName,
      stripe_id: subscriptionId,
      renew_at: new Date((subscription as any).current_period_end * 1000).toISOString(),
    })

  if (error) {
    console.error('Error updating subscription:', error)
  } else {
    console.log(`Updated subscription for user ${userId} to ${planName}`)
    try {
      const clerk = await clerkClient()
      await clerk.users.updateUser(userId, { publicMetadata: { plan: planName } })
    } catch (e) {
      console.error('Failed to update Clerk user publicMetadata:', e)
    }
  }
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string
  
  if (!subscriptionId) return

  const subscription = await stripe.subscriptions.retrieve(subscriptionId)
  const customerId = subscription.customer as string
  const customer = await stripe.customers.retrieve(customerId)
  const userId = (customer as Stripe.Customer).metadata?.user_id

  if (!userId) return

  // Update renewal date
  const { error } = await supabaseAdmin
    .from('subscription')
    .update({
      renew_at: new Date((subscription as any).current_period_end * 1000).toISOString(),
    })
    .eq('user_id', userId)

  if (error) {
    console.error('Error updating renewal date:', error)
  }
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string
  
  if (!subscriptionId) return

  const subscription = await stripe.subscriptions.retrieve(subscriptionId)
  const customerId = subscription.customer as string
  const customer = await stripe.customers.retrieve(customerId)
  const userId = (customer as Stripe.Customer).metadata?.user_id

  if (!userId) return

  // Downgrade to free plan after payment failure
  const { error } = await supabaseAdmin
    .from('subscription')
    .update({
      plan_name: 'Free',
      stripe_id: null,
      renew_at: null,
    })
    .eq('user_id', userId)

  if (error) {
    console.error('Error downgrading subscription:', error)
  } else {
    console.log(`Downgraded user ${userId} to Free plan due to payment failure`)
    try {
      const clerk = await clerkClient()
      await clerk.users.updateUser(userId, { publicMetadata: { plan: 'Free' } })
    } catch (e) {
      console.error('Failed to update Clerk user publicMetadata:', e)
    }
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string
  const customer = await stripe.customers.retrieve(customerId)
  const userId = (customer as Stripe.Customer).metadata?.user_id

  if (!userId) return

  // Downgrade to free plan
  const { error } = await supabaseAdmin
    .from('subscription')
    .update({
      plan_name: 'Free',
      stripe_id: null,
      renew_at: null,
    })
    .eq('user_id', userId)

  if (error) {
    console.error('Error handling subscription deletion:', error)
  } else {
    console.log(`Cancelled subscription for user ${userId}`)
    try {
      const clerk = await clerkClient()
      await clerk.users.updateUser(userId, { publicMetadata: { plan: 'Free' } })
    } catch (e) {
      console.error('Failed to update Clerk user publicMetadata:', e)
    }
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string
  const customer = await stripe.customers.retrieve(customerId)
  const userId = (customer as Stripe.Customer).metadata?.user_id

  if (!userId) return

  const priceId = subscription.items.data[0]?.price.id
  const planName = getPlanNameFromPriceId(priceId)

  // Update subscription details
  const { error } = await supabaseAdmin
    .from('subscription')
    .update({
      plan_name: planName,
      renew_at: new Date((subscription as any).current_period_end * 1000).toISOString(),
    })
    .eq('user_id', userId)

  if (error) {
    console.error('Error updating subscription:', error)
  } else {
    console.log(`Updated subscription for user ${userId} to ${planName}`)
    try {
      const clerk = await clerkClient()
      await clerk.users.updateUser(userId, { publicMetadata: { plan: planName } })
    } catch (e) {
      console.error('Failed to update Clerk user publicMetadata:', e)
    }
  }
}

function getPlanNameFromPriceId(priceId: string): string {
  // You'll need to set these environment variables with your actual Stripe price IDs
  const priceIdMap: Record<string, string> = {
  [process.env.STRIPE_STARTER_MONTHLY_PRICE_ID!]: 'Starter',
  [process.env.STRIPE_STARTER_YEARLY_PRICE_ID!]: 'Starter',
  [process.env.STRIPE_PRO_MONTHLY_PRICE_ID!]: 'Pro',
  [process.env.STRIPE_PRO_YEARLY_PRICE_ID!]: 'Pro',
  }

  return priceIdMap[priceId] || 'Free'
}
