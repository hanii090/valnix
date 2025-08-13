import { NextResponse } from 'next/server'
import { PRICING_PLANS } from '@/lib/stripe'

export async function GET() {
  const safePlans = Object.fromEntries(
    Object.entries(PRICING_PLANS).map(([key, plan]) => {
      const { stripeMonthlyPriceId, stripeYearlyPriceId, ...rest } = plan
      void stripeMonthlyPriceId
      void stripeYearlyPriceId
      return [key, rest]
    })
  )
  return NextResponse.json(safePlans)
}
