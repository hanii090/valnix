// Client-safe pricing constants (no Stripe SDK usage here)
export const PRICING_PLANS = {
  free: {
    name: 'Free',
    price: 0,
    interval: null,
    dailyLimit: 3,
    featuresCount: 2,
    features: [
      '3 AI generations per day',
      'Access to 2 basic tools',
      'Basic business planning',
      'Community support'
    ]
  },
  starter: {
    name: 'Starter',
    price: 9.99,
    yearlyPrice: 99.90,
    interval: 'month',
    dailyLimit: 15,
    featuresCount: 4,
    // Stripe price IDs are only referenced on the server; keep placeholders here if needed
    features: [
      '15 AI generations per day',
      'Access to 4 business tools',
      'PDF export',
      'Email support',
      'Basic templates'
    ]
  },
  pro: {
    name: 'Pro',
    price: 17.99,
    yearlyPrice: 179.90,
    interval: 'month',
    dailyLimit: 50,
    featuresCount: 6,
    features: [
      '50 AI generations per day',
      'Access to all 6 business tools',
      'Advanced PDF export with branding',
      'Priority support',
      'Advanced templates',
      'Market research & analytics'
    ]
  }
} as const

export type PlanName = keyof typeof PRICING_PLANS
