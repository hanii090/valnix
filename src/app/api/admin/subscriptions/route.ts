import { NextRequest, NextResponse } from 'next/server'
import { requireAdminAPI } from '@/lib/admin'
import { supabase } from '@/lib/supabase'
import { stripe } from '@/lib/stripe'
import { STRIPE_PLANS, resolvePriceId } from '@/lib/plans'
import { clerkClient } from '@clerk/nextjs/server'
import { getDefaultCurrency } from '@/lib/currency'

export async function POST(req: NextRequest) {
  const admin = await requireAdminAPI()
  if ('error' in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status })
  }

  try {
    const body = await req.json()
    const { targetUserId, planName, interval = 'month', prorate = true, currency } = body

    if (!targetUserId || !planName) {
      return NextResponse.json({ error: 'Missing targetUserId or planName' }, { status: 400 })
    }

    const planKey = planName.toLowerCase() as keyof typeof STRIPE_PLANS
    const plan = STRIPE_PLANS[planKey]
    if (!plan) {
      return NextResponse.json({ error: 'Invalid planName' }, { status: 400 })
    }

    const { data: subRow } = await supabase
      .from('subscription')
      .select('stripe_id')
      .eq('user_id', targetUserId)
      .single()

    if (planKey === 'free') {
      if (subRow?.stripe_id) {
        try {
          await stripe.subscriptions.cancel(subRow.stripe_id)
        } catch (e) {
          console.error('Admin cancel subscription error:', e)
        }
      }
      await supabase
        .from('subscription')
        .upsert({ user_id: targetUserId, plan_name: 'Free', updated_at: new Date().toISOString() }, { onConflict: 'user_id' })

      try {
        const clerk = await clerkClient()
        await clerk.users.updateUser(targetUserId, { publicMetadata: { plan: 'Free' } })
      } catch (e) {
        console.error('Admin Clerk metadata update failed:', e)
      }

      return NextResponse.json({ success: true })
    }

    const chosenCurrency = (currency || getDefaultCurrency()).toUpperCase()
    const priceId = resolvePriceId(planKey, interval === 'year' ? 'year' : 'month', chosenCurrency)
    if (!priceId) {
      return NextResponse.json({ error: 'Billing not configured for selected plan/currency' }, { status: 503 })
    }

    if (subRow?.stripe_id) {
      try {
        const subscription = await stripe.subscriptions.retrieve(subRow.stripe_id)
        const currentItem = subscription.items.data[0]
        await stripe.subscriptions.update(subscription.id, {
          items: [{ id: currentItem.id, price: priceId }],
          proration_behavior: prorate ? 'create_prorations' : 'none',
          metadata: { user_id: targetUserId, plan_name: plan.name, interval, currency: chosenCurrency, changed_by: 'admin' }
        })
      } catch (e) {
        console.error('Admin change plan via Stripe failed:', e)
      }
    }

    await supabase
      .from('subscription')
      .upsert({ user_id: targetUserId, plan_name: plan.name, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })

    try {
      const clerk = await clerkClient()
      await clerk.users.updateUser(targetUserId, { publicMetadata: { plan: plan.name } })
    } catch (e) {
      console.error('Admin Clerk metadata update failed:', e)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Admin subscriptions API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
