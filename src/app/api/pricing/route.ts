import { NextRequest, NextResponse } from 'next/server'
import { PRICING_PLANS } from '@/lib/stripe'
import type { Currency } from '@/lib/currency'

const EXCHANGE_RATES: Record<Currency, number> = {
  GBP: 1,
  USD: 1.27,
  EUR: 1.17,
}

export async function GET(request: NextRequest) {
  const currencyParam = (request.nextUrl.searchParams.get('currency') || 'GBP').toUpperCase()
  const currency: Currency = ['USD', 'EUR', 'GBP'].includes(currencyParam as Currency)
    ? (currencyParam as Currency)
    : 'GBP'
  const rate = EXCHANGE_RATES[currency]

  const safePlans = Object.fromEntries(
    Object.entries(PRICING_PLANS).map(([key, plan]) => {
      const { stripeMonthlyPriceId, stripeYearlyPriceId, price, yearlyPrice, ...rest } = plan
      void stripeMonthlyPriceId
      void stripeYearlyPriceId
      return [
        key,
        {
          ...rest,
          price: Number((price * rate).toFixed(2)),
          yearlyPrice: yearlyPrice ? Number((yearlyPrice * rate).toFixed(2)) : undefined,
        },
      ]
    })
  )

  return NextResponse.json(safePlans)
}
