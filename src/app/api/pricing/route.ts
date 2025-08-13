import { NextRequest, NextResponse } from 'next/server'
import { PRICING_PLANS } from '@/lib/pricing'
import { getExchangeRate } from '@/lib/exchange-rates'
import type { Currency } from '@/lib/currency'

const SUPPORTED_CURRENCIES: Currency[] = ['USD', 'EUR', 'GBP']

function convertPlanPrices(rate: number) {
  return Object.fromEntries(
    Object.entries(PRICING_PLANS).map(([key, plan]) => {
      const converted = { ...plan }
      if (typeof plan.price === 'number') {
        converted.price = Number((plan.price * rate).toFixed(2))
      }
      if ('yearlyPrice' in plan && typeof plan.yearlyPrice === 'number') {
        converted.yearlyPrice = Number((plan.yearlyPrice * rate).toFixed(2))
      }
      return [key, converted]
    })
  )
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const currency = (searchParams.get('currency') || 'GBP').toUpperCase() as Currency

    if (!SUPPORTED_CURRENCIES.includes(currency)) {
      return NextResponse.json(
        { error: 'Unsupported currency' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      )
    }

    const rate = currency === 'GBP' ? 1 : await getExchangeRate(currency)
    const plans = convertPlanPrices(rate)

    return NextResponse.json(
      { plans, currency },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('Pricing API error:', error)
    const message =
      error instanceof Error && error.message === 'Unsupported currency'
        ? 'Unsupported currency'
        : 'Failed to fetch exchange rates'
    return NextResponse.json(
      { error: message },
      {
        status: message === 'Unsupported currency' ? 400 : 502,
        headers: { 'Cache-Control': 'no-store' }
      }
    )
  }
}
