import { NextResponse } from 'next/server'
import { PRICING_PLANS } from '@/lib/pricingPlans'

export async function GET() {
  return NextResponse.json({ plans: PRICING_PLANS })
}
