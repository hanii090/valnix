import type { Currency } from './currency'

// Cache exchange rates in memory for a short time to avoid hitting the API on every request
let cached: { timestamp: number; rates: Record<string, number> } | null = null
const CACHE_DURATION_MS = 60 * 60 * 1000 // 1 hour
const BASE_CURRENCY: Currency = 'GBP'

async function fetchLatestRates(): Promise<Record<string, number>> {
  const shouldUseCache = cached && Date.now() - cached.timestamp < CACHE_DURATION_MS
  if (shouldUseCache) {
    return cached!.rates
  }

  const apiUrl =
    process.env.EXCHANGE_RATES_API_URL ||
    `https://api.exchangerate.host/latest?base=${BASE_CURRENCY}`

  const res = await fetch(apiUrl)
  if (!res.ok) {
    throw new Error(`Exchange rate request failed with status ${res.status}`)
  }

  const data = (await res.json()) as { rates?: Record<string, number> }
  if (!data.rates) {
    throw new Error('Invalid exchange rate response')
  }

  cached = { timestamp: Date.now(), rates: data.rates }
  return data.rates
}

export async function getExchangeRate(target: string): Promise<number> {
  const currency = target.toUpperCase()
  const rates = await fetchLatestRates()

  const rate = rates[currency]
  if (typeof rate !== 'number') {
    throw new Error('Unsupported currency')
  }

  return rate
}
