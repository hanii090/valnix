export const PLANS = {
  free: {},
  pro: {
    prices: {
      monthly: "price_pro_monthly",
      yearly: "price_pro_yearly",
    },
  },
  business: {
    prices: {
      monthly: "price_business_monthly",
      yearly: "price_business_yearly",
    },
  },
} as const;

export type PlanId = keyof typeof PLANS;
