import { NextResponse } from 'next/server'
import { PRICING_PLANS } from '@/lib/plans'

export async function GET() {
  return NextResponse.json({ plans: PRICING_PLANS })
}
