import { NextRequest, NextResponse } from 'next/server'
import { currentUser, User } from '@clerk/nextjs/server'
import { stripe } from '@/lib/stripe'
import { STRIPE_PLANS, resolvePriceId } from '@/lib/plans'
import { getDefaultCurrency } from '@/lib/currency'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { action, planName, interval = 'month', currency: bodyCurrency, redirect_url } = body

    if (action === 'create-checkout') {
      return await createCheckoutSession(user, planName, interval, bodyCurrency, redirect_url)
    } else if (action === 'create-portal') {
      return await createBillingPortal(user)
    } else if (action === 'change-plan') {
      const { prorate = true } = body
      return await changePlan(user, planName, interval, Boolean(prorate), bodyCurrency)
    } else if (action === 'cancel-subscription') {
      return await cancelSubscription(user)
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Billing API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function createCheckoutSession(
  user: User,
  planName: string,
  interval: string,
  requestedCurrency?: string,
  redirectUrl?: string
) {
  const plan = STRIPE_PLANS[planName as keyof typeof STRIPE_PLANS]
  
  if (!plan || planName === 'free') {
    return NextResponse.json(
      { error: 'Invalid plan' },
      { status: 400 }
    )
  }

  // Get or create Stripe customer
  let customerId = await getStripeCustomerId(user)
  
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.emailAddresses[0]?.emailAddress,
      name: `${user.firstName} ${user.lastName}`,
      metadata: {
        user_id: user.id,
      },
    })
    customerId = customer.id
  }

  // Type guard to check if plan has Stripe price IDs
  if (!('stripeMonthlyPriceId' in plan)) {
    return NextResponse.json(
      { error: 'Invalid plan selected' },
      { status: 400 }
    )
  }

  const currency = (requestedCurrency as ReturnType<typeof getDefaultCurrency>) || getDefaultCurrency()
  const priceId = resolvePriceId(planName, interval === 'year' ? 'year' : 'month', currency)
  
  // Validate that price ID is properly configured
  if (!priceId || priceId.includes('replace_me') || priceId === '') {
    console.error(`Billing configuration error for ${planName} plan. Price ID: ${priceId}`)
    return NextResponse.json(
      { error: 'Billing configuration incomplete. Please contact support or try again later.' },
      { status: 503 }
    )
  }

  try {
    console.info('analytics:checkout_started', { userId: user.id, planName, interval })
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}${redirectUrl || '/dashboard'}?success=true&plan=${planName}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}${redirectUrl ? `/pricing?canceled=true&redirect_url=${encodeURIComponent(redirectUrl)}` : '/pricing?canceled=true'}`,
      allow_promotion_codes: true,
      billing_address_collection: 'required',
      customer_update: {
        address: 'auto',
      },
      metadata: {
        user_id: user.id,
        plan_name: planName,
        interval: interval,
        currency
      }
    })

    return NextResponse.json({ url: session.url })
  } catch (stripeError: unknown) {
    console.error('Stripe checkout session creation failed:', stripeError)
    const errorMessage = stripeError instanceof Error ? stripeError.message : 'Unknown payment processing error'
    return NextResponse.json(
      { error: `Payment processing error: ${errorMessage}` },
      { status: 500 }
    )
  }
}

async function changePlan(
  user: User,
  planName: string,
  interval: string,
  prorate: boolean,
  requestedCurrency?: string
) {
  const plan = STRIPE_PLANS[planName as keyof typeof STRIPE_PLANS]

  if (!plan || planName === 'free') {
    return NextResponse.json(
      { error: 'Invalid target plan' },
      { status: 400 }
    )
  }

  // Ensure the user has an active subscription to update
  const { data: subRow } = await supabase
    .from('subscription')
    .select('stripe_id')
    .eq('user_id', user.id)
    .single()

  if (!subRow?.stripe_id) {
    // No subscription yet; fall back to checkout flow
    return await createCheckoutSession(user, planName, interval)
  }

  // Type guard for price IDs
  if (!('stripeMonthlyPriceId' in plan)) {
    return NextResponse.json(
      { error: 'Invalid plan selected' },
      { status: 400 }
    )
  }

  const currency = (requestedCurrency as ReturnType<typeof getDefaultCurrency>) || getDefaultCurrency()
  const priceId = resolvePriceId(planName, interval === 'year' ? 'year' : 'month', currency)
  if (!priceId || priceId.includes('replace_me') || priceId === '') {
    console.error(`Billing configuration error for ${planName} plan. Price ID: ${priceId}`)
    return NextResponse.json(
      { error: 'Billing configuration incomplete. Please contact support or try again later.' },
      { status: 503 }
    )
  }

  try {
    // Retrieve subscription to get the current item
    const subscription = await stripe.subscriptions.retrieve(subRow.stripe_id)
    const currentItem = subscription.items.data[0]
  const updated = await stripe.subscriptions.update(subscription.id, {
      items: [
        { id: currentItem.id, price: priceId }
      ],
  proration_behavior: prorate ? 'create_prorations' : 'none',
  metadata: { user_id: user.id, plan_name: planName, interval, currency }
    })

    console.info('analytics:plan_changed', { userId: user.id, planName, interval, prorate })
    return NextResponse.json({ success: true, subscriptionId: updated.id })
  } catch (error) {
    console.error('Stripe change plan failed:', error)
    return NextResponse.json({ error: 'Failed to change plan' }, { status: 500 })
  }
}

async function createBillingPortal(user: User) {
  const customerId = await getStripeCustomerId(user)
  
  if (!customerId) {
    return NextResponse.json(
      { error: 'No subscription found' },
      { status: 404 }
    )
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  })

  return NextResponse.json({ url: session.url })
}

async function cancelSubscription(user: User) {
  const { data: subscription } = await supabase
    .from('subscription')
    .select('stripe_id')
    .eq('user_id', user.id)
    .single()

  if (!subscription?.stripe_id) {
    return NextResponse.json(
      { error: 'No active subscription found' },
      { status: 404 }
    )
  }

  await stripe.subscriptions.cancel(subscription.stripe_id)

  return NextResponse.json({ success: true })
}

async function getStripeCustomerId(user: User): Promise<string | null> {
  // First, check if we have a customer ID in our database
  const { data: subscription } = await supabase
    .from('subscription')
    .select('stripe_id')
    .eq('user_id', user.id)
    .single()

  if (subscription?.stripe_id) {
    // Get the subscription to find the customer
    const stripeSubscription = await stripe.subscriptions.retrieve(subscription.stripe_id)
    return stripeSubscription.customer as string
  }

  // Search for existing customer by email
  const customers = await stripe.customers.list({
    email: user.emailAddresses[0]?.emailAddress,
    limit: 1,
  })

  return customers.data[0]?.id || null
}
