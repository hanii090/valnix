import { NextRequest, NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { supabaseAdmin } from '@/lib/supabase'

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET

export async function POST(req: NextRequest) {
  if (!webhookSecret) {
    console.error('CLERK_WEBHOOK_SECRET is not configured')
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    )
  }

  // Get the headers
  const headerPayload = req.headers
  const svix_id = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json(
      { error: 'Missing svix headers' },
      { status: 400 }
    )
  }

  // Get the body
  const payload = await req.json()
  const body = JSON.stringify(payload)

  // Create a new Svix instance with your secret.
  const wh = new Webhook(webhookSecret)

  // Generic event envelope; shape of data varies for billing events
  interface WebhookEvent { type: string; data: Record<string, unknown> }
  let evt: WebhookEvent

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as { type: string; data: { id: string } }
  } catch (err) {
    console.error('Error verifying webhook:', err)
    return NextResponse.json(
      { error: 'Webhook verification failed' },
      { status: 400 }
    )
  }

  // Handle the webhook
  const eventType = evt.type
  // For user.* events data.id is user id; for billing.subscription.* events data.user_id (or data.customer_id)
  const data = evt.data as Record<string, unknown>
  const userId: string | undefined =
    (data.id as string | undefined) ||
    (data.user_id as string | undefined) ||
    (data.customer_id as string | undefined)

  try {
  if (eventType === 'user.created') {
      console.log(`Creating Supabase records for user: ${userId}`)

      // Create subscription record
      const { error: subError } = await supabaseAdmin
        .from('subscription')
        .insert({
          user_id: userId,
          plan_name: 'Free'
        })

      if (subError) {
        console.error('Error creating subscription:', subError)
        throw subError
      }

      // Create usage record for today
      const today = new Date().toISOString().split('T')[0]
      const { error: usageError } = await supabaseAdmin
        .from('usage')
        .insert({
          user_id: userId,
          date: today,
          count: 0,
          plan_tier: 'Free'
        })

      if (usageError) {
        console.error('Error creating usage record:', usageError)
        throw usageError
      }

      // Generate referral code
      const referralCode = generateReferralCode()
      const { error: referralError } = await supabaseAdmin
        .from('referral')
        .insert({
          user_id: userId,
          referral_code: referralCode,
          referred_users: []
        })

      if (referralError) {
        console.error('Error creating referral record:', referralError)
        throw referralError
      }

      console.log(`Successfully created records for user: ${userId}`)
    }

  if (eventType === 'user.deleted') {
      console.log(`Cleaning up records for deleted user: ${userId}`)

      // Clean up user data (optional - you might want to keep for analytics)
      await Promise.all([
        supabaseAdmin.from('analysis').delete().eq('user_id', userId),
        supabaseAdmin.from('usage').delete().eq('user_id', userId),
        supabaseAdmin.from('subscription').delete().eq('user_id', userId),
        supabaseAdmin.from('referral').delete().eq('user_id', userId),
      ])

      console.log(`Successfully cleaned up records for user: ${userId}`)
    }

    // Handle Clerk Billing subscription events (Beta / experimental)
    if (eventType.startsWith('billing.subscription.')) {
      if (!userId) {
        console.warn('Subscription event without user id')
        return NextResponse.json({ success: false, skipped: true })
      }
      try {
        // Best-effort extraction of plan identifier from payload
        const billingData = data as {
          plan?: { id?: string }
          plan_id?: string
          price?: { plan_id?: string }
          status?: string
        }
        const planId: string | undefined =
          billingData.plan?.id ||
          billingData.plan_id ||
          billingData.price?.plan_id
        const status: string | undefined = billingData.status
        const proId = process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_ID
        const plusId = process.env.NEXT_PUBLIC_CLERK_PLUS_PLAN_ID

        let planName: 'Free' | 'Pro' | 'Plus' = 'Free'
        if (planId) {
          if (plusId && planId === plusId) planName = 'Plus'
          else if (proId && planId === proId) planName = 'Pro'
        }
        // If canceled / deleted set to Free
        if (eventType === 'billing.subscription.deleted' || status === 'canceled' || status === 'unpaid' || status === 'past_due') {
          planName = 'Free'
        }
        await supabaseAdmin
          .from('subscription')
          .upsert({ user_id: userId, plan_name: planName, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
        console.log(`Updated subscription for user ${userId} -> ${planName}`)
      } catch (subErr) {
        console.error('Failed processing subscription event:', subErr)
        return NextResponse.json({ error: 'Subscription processing failed' }, { status: 500 })
      }
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error processing webhook:', error)
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    )
  }
}

function generateReferralCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}
