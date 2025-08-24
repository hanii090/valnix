import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import Stripe from 'stripe'
import { PLANS, type PlanId } from '@/lib/plan'

export async function POST(req: NextRequest) {
  try {
    // Authenticate user
    const { userId } = await auth()
    if (!userId) {
      console.error('Checkout: Unauthorized request')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse request body
    let body
    try {
      body = await req.json()
    } catch (error) {
      console.error('Checkout: Invalid JSON body:', error)
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const { planId, interval } = body
    
    // Validate required fields
    if (!planId || !interval) {
      console.error('Checkout: Missing required fields:', { planId, interval })
      return NextResponse.json({ 
        error: 'Missing planId or interval',
        details: { planId, interval }
      }, { status: 400 })
    }

    // Validate plan exists and is not free
    const plan = PLANS[planId as PlanId]
    if (!plan) {
      console.error('Checkout: Invalid plan ID:', planId)
      return NextResponse.json({ 
        error: 'Invalid plan ID',
        details: { planId, availablePlans: Object.keys(PLANS) }
      }, { status: 400 })
    }

    if (plan.id === 'free') {
      console.error('Checkout: Cannot checkout free plan:', planId)
      return NextResponse.json({ 
        error: 'Cannot checkout free plan',
        details: { planId }
      }, { status: 400 })
    }

    // Get price ID for the selected interval
    const priceId = interval === 'year' 
      ? plan.stripePriceId?.yearly 
      : plan.stripePriceId?.monthly

    if (!priceId) {
      console.error('Checkout: Price not configured for plan/interval:', { planId, interval, plan })
      return NextResponse.json({ 
        error: 'Price not configured for this plan/interval',
        details: { planId, interval, availablePrices: plan.stripePriceId }
      }, { status: 400 })
    }

    // Validate Stripe configuration
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY
    if (!stripeSecretKey) {
      console.error('Checkout: Stripe secret key not configured')
      return NextResponse.json({ 
        error: 'Stripe not configured',
        details: 'Missing STRIPE_SECRET_KEY environment variable'
      }, { status: 500 })
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2025-07-30.basil'
    })

    // Validate price exists in Stripe
    try {
      await stripe.prices.retrieve(priceId)
    } catch (error) {
      console.error('Checkout: Invalid Stripe price ID:', { priceId, error })
      return NextResponse.json({ 
        error: 'Invalid price configuration',
        details: { priceId, error: error instanceof Error ? error.message : 'Unknown error' }
      }, { status: 400 })
    }

    // Get app URL for success/cancel redirects
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    if (!appUrl) {
      console.error('Checkout: App URL not configured')
      return NextResponse.json({ 
        error: 'App configuration error',
        details: 'Missing NEXT_PUBLIC_APP_URL environment variable'
      }, { status: 500 })
    }

    console.log('Checkout: Creating session for user:', { userId, planId, interval, priceId })

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${appUrl}/dashboard?success=true&plan=${planId}`,
      cancel_url: `${appUrl}/pricing?canceled=true&plan=${planId}`,
      metadata: {
        user_id: userId,
        plan_id: planId,
        interval: interval
      },
      subscription_data: {
        metadata: {
          user_id: userId,
          plan_id: planId
        }
      },
      customer_email: undefined, // Let Stripe handle customer creation
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      tax_id_collection: {
        enabled: true,
      }
    })

    console.log('Checkout: Session created successfully:', { sessionId: session.id, url: session.url })

    if (!session.url) {
      console.error('Checkout: Session created but no URL returned:', session)
      return NextResponse.json({ 
        error: 'Failed to generate checkout URL',
        details: 'Stripe session created but URL is missing'
      }, { status: 500 })
    }

    return NextResponse.json({ 
      url: session.url,
      sessionId: session.id,
      planId,
      interval
    })

  } catch (error) {
    console.error('Checkout: Unexpected error:', error)
    
    // Handle Stripe-specific errors
    if (error instanceof Stripe.errors.StripeError) {
      return NextResponse.json({ 
        error: 'Payment processing error',
        details: error.message,
        code: error.code
      }, { status: 400 })
    }

    // Handle other errors
    return NextResponse.json({ 
      error: 'Failed to create checkout session',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
