export const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    quota: { generationsPerDay: 5 },
    features: [
      '5 AI generations per day',
      'Access to all 6 business planning tools',
      'Basic PDF export',
      'Community support',
      'Standard response time'
    ],
    highlights: [
      'Perfect for trying out Valnix',
      'No credit card required',
      'Full access to core features'
    ]
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: 10,
    yearlyPrice: 100,
    quota: { generationsPerDay: 25 },
    features: [
      '25 AI generations per day',
      'All 6 business planning tools',
      'Enhanced PDF export with branding',
      'Priority queue access',
      'Plan Gallery access',
      'Email support',
      'Advanced export formats'
    ],
    highlights: [
      'Best for individual entrepreneurs',
      'Save 17% with yearly billing',
      'Professional business plans'
    ]
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 29,
    yearlyPrice: 290,
    quota: { generationsPerDay: 100 },
    features: [
      '100 AI generations per day',
      'All 6 business planning tools',
      'Premium PDF export with custom branding',
      'Priority queue access',
      'Plan Gallery access',
      'Priority email support',
      'Advanced export formats (Word, PowerPoint)',
      'Custom templates',
      'Analytics dashboard'
    ],
    highlights: [
      'Best for growing startups',
      'Save 17% with yearly billing',
      'Unlimited business planning'
    ]
  },
  business: {
    id: 'business',
    name: 'Business',
    monthlyPrice: 79,
    yearlyPrice: 790,
    quota: { generationsPerDay: Infinity },
    features: [
      'Unlimited AI generations per day',
      'All 6 business planning tools',
      'Enterprise PDF export with full branding',
      'Highest priority queue access',
      'Plan Gallery access',
      'Dedicated support manager',
      'All export formats (PDF, Word, PowerPoint, Excel)',
      'Custom templates & branding',
      'Advanced analytics dashboard',
      'Team collaboration features',
      'API access',
      'Custom integrations'
    ],
    highlights: [
      'Best for established businesses',
      'Save 17% with yearly billing',
      'Enterprise-grade features'
    ]
  }
}

export type PlanId = keyof typeof PLANS
export const PLAN_IDS = Object.keys(PLANS) as PlanId[]
