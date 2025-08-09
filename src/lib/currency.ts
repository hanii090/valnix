export type Currency = 'USD' | 'EUR' | 'GBP'

export function getDefaultCurrency(): Currency {
  const env = (process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'GBP').toUpperCase()
  if (env === 'USD' || env === 'EUR' || env === 'GBP') return env
  return 'GBP'
}

export function formatAmount(amount: number, currency?: Currency) {
  const curr = currency || getDefaultCurrency()
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: curr, minimumFractionDigits: 0 }).format(amount)
}
